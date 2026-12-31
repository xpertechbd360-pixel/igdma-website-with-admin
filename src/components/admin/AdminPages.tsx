import { FormEvent, Fragment, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Copy,
  ExternalLink,
  Eye,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  BuiltInPageControl,
  BuiltInPageStatus,
  CmsCustomPage,
  HeroMetricItem,
  slugify,
  TestimonialItem,
  useCms,
} from '../../lib/cmsStore';
import {
  analyzePageSeo,
  createDefaultEntitySeo,
  EntitySeo,
  getPageWordCount,
  mergeEntitySeo,
  SeoPageInput,
} from '../../lib/seoEngine';
import { SeoEditorPanel } from './seo/SeoEditorPanel';

type PagesSubTab = 'custom' | 'builtin' | 'homepage';

interface AdminPagesProps {
  initialCreateCustom?: boolean;
  initialEditCustomId?: string | null;
  onClearInitial?: () => void;
  onPreviewPath: (path: string) => void;
  onNotify: (message: string) => void;
}

function buildEmptyCustomPage(): CmsCustomPage {
  return {
    id: '',
    title: '',
    navLabel: '',
    eyebrow: 'IGDMA Special Campaign',
    headline: '',
    subheadline: '',
    heroImage: '',
    sections: [
      {
        heading: 'Overview & Strategy',
        body: 'Outline the scope, timeline, and measurable growth targets for this landing page.',
      },
    ],
    ctaLabel: 'Request Free Audit',
    ctaPath: '/contact',
    status: 'draft',
    showInNav: false,
    showInFooter: true,
    noindex: false,
    seo: createDefaultEntitySeo('WebPage'),
    createdAt: '',
    updatedAt: '',
  };
}

function toSeoPageInput(page: CmsCustomPage): SeoPageInput {
  return {
    id: slugify(page.id || page.title) || 'your-page',
    title: page.title || page.headline || 'Untitled Page',
    headline: page.headline,
    subheadline: page.subheadline,
    eyebrow: page.eyebrow,
    sections: page.sections,
    heroImage: page.heroImage,
    ctaLabel: page.ctaLabel,
    ctaPath: page.ctaPath,
    status: page.status,
    noindex: page.noindex,
    updatedAt: page.updatedAt,
    seo: page.seo,
  };
}

function toBuiltInSeoInput(p: BuiltInPageControl): SeoPageInput {
  return {
    id: p.id,
    title: p.customTitle.trim() || p.defaultTitle || p.label,
    headline: p.defaultTitle || p.label,
    subheadline: p.seo?.metaDescription || '',
    eyebrow: p.label,
    sections: [],
    routePath: p.path,
    noindex: p.noindex,
    seo: {
      ...mergeEntitySeo(p.seo, 'WebPage'),
      metaTitle: p.seo?.metaTitle || p.customTitle || '',
    },
  };
}

export function AdminPages({
  initialCreateCustom,
  initialEditCustomId,
  onClearInitial,
  onPreviewPath,
  onNotify,
}: AdminPagesProps) {
  const {
    pageControl,
    updatePageControl,
    customPages,
    saveCustomPage,
    deleteCustomPage,
    toggleCustomPageStatus,
    duplicateCustomPage,
    bulkUpdateCustomPageStatus,
    bulkDeleteCustomPages,
    posts,
    services,
    seoConfig,
    settings,
    media,
  } = useCms();

  const [subTab, setSubTab] = useState<PagesSubTab>('custom');

  // WordPress-like table filters & bulk state for Pages
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'title'>('newest');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  // Full WordPress-like Page Editor workspace
  const [editingPage, setEditingPage] = useState<CmsCustomPage | null>(null);
  const [originalPageId, setOriginalPageId] = useState<string | undefined>(undefined);
  const [editorMode, setEditorMode] = useState<'edit' | 'preview'>('edit');
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [savingCustom, setSavingCustom] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Built-in Page Controls local draft
  const [pagesDraft, setPagesDraft] = useState<BuiltInPageControl[]>(() =>
    [...pageControl.pages].sort((a, b) => a.navOrder - b.navOrder)
  );
  const [expandedPageId, setExpandedPageId] = useState<string | null>(null);
  const [editingBuiltInSeoId, setEditingBuiltInSeoId] = useState<string | null>(null);
  const [savingBuiltIn, setSavingBuiltIn] = useState(false);

  // Homepage blocks local draft
  const [metricsDraft, setMetricsDraft] = useState<HeroMetricItem[]>(pageControl.heroMetrics);
  const [brandsDraft, setBrandsDraft] = useState<string[]>(pageControl.clientBrands);
  const [brandInput, setBrandInput] = useState('');
  const [testimonialsDraft, setTestimonialsDraft] = useState<TestimonialItem[]>(
    pageControl.testimonials
  );
  const [savingBlocks, setSavingBlocks] = useState(false);

  useEffect(() => {
    setPagesDraft([...pageControl.pages].sort((a, b) => a.navOrder - b.navOrder));
    setMetricsDraft(pageControl.heroMetrics);
    setBrandsDraft(pageControl.clientBrands);
    setTestimonialsDraft(pageControl.testimonials);
  }, [pageControl]);

  useEffect(() => {
    if (initialCreateCustom) {
      setSubTab('custom');
      setEditingPage(buildEmptyCustomPage());
      setOriginalPageId(undefined);
      setEditorMode('edit');
      setShowMediaPicker(false);
      setCustomError(null);
      onClearInitial?.();
    } else if (initialEditCustomId) {
      const target = customPages.find((p) => p.id === initialEditCustomId);
      if (target) {
        setSubTab('custom');
        setEditingPage({
          ...target,
          sections: target.sections.length
            ? target.sections.map((s) => ({ ...s }))
            : [{ heading: '', body: '' }],
          seo: mergeEntitySeo(target.seo, 'WebPage'),
        });
        setOriginalPageId(target.id);
        setEditorMode('edit');
        setShowMediaPicker(false);
        setCustomError(null);
      }
      onClearInitial?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCreateCustom, initialEditCustomId]);

  const counts = useMemo(
    () => ({
      all: customPages.length,
      published: customPages.filter((p) => p.status === 'published').length,
      draft: customPages.filter((p) => p.status === 'draft').length,
    }),
    [customPages]
  );

  const filteredPages = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = customPages.filter((page) => {
      if (statusFilter !== 'all' && page.status !== statusFilter) return false;
      if (
        q &&
        !`${page.title} ${page.headline} ${page.id} ${page.eyebrow}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });
  }, [customPages, statusFilter, search, sortBy]);

  const allSelected =
    filteredPages.length > 0 && filteredPages.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredPages.map((p) => p.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openCustomEditor = (page?: CmsCustomPage) => {
    setSubTab('custom');
    if (page) {
      setEditingPage({
        ...page,
        sections: page.sections.length
          ? page.sections.map((s) => ({ ...s }))
          : [{ heading: '', body: '' }],
        seo: mergeEntitySeo(page.seo, 'WebPage'),
      });
      setOriginalPageId(page.id);
    } else {
      setEditingPage(buildEmptyCustomPage());
      setOriginalPageId(undefined);
    }
    setEditorMode('edit');
    setShowMediaPicker(false);
    setCustomError(null);
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    setEditingPage((prev) => {
      if (!prev) return prev;
      const next = [...prev.sections];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= next.length) return prev;
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return { ...prev, sections: next };
    });
  };

  const handleSaveCustomPage = async (targetStatus?: 'published' | 'draft') => {
    if (!editingPage) return;
    const titleClean = editingPage.title.trim();
    const idClean = slugify(originalPageId || editingPage.id.trim() || titleClean);
    if (!titleClean || !idClean) {
      setCustomError('Page title and URL slug are required.');
      return;
    }

    const nextSeo = mergeEntitySeo(editingPage.seo, 'WebPage');
    const nextNoindex = Boolean(editingPage.noindex || !nextSeo.robots.index);

    const payload: CmsCustomPage = {
      ...editingPage,
      id: idClean,
      title: titleClean,
      navLabel: editingPage.navLabel.trim() || titleClean,
      headline: editingPage.headline.trim() || titleClean,
      sections: editingPage.sections
        .map((s) => ({ heading: s.heading.trim(), body: s.body.trim() }))
        .filter((s) => s.heading || s.body),
      status: targetStatus ?? editingPage.status,
      noindex: nextNoindex,
      seo: {
        ...nextSeo,
        robots: {
          ...nextSeo.robots,
          index: !nextNoindex,
        },
      },
    };

    setCustomError(null);
    setSavingCustom(true);
    try {
      await saveCustomPage(payload, originalPageId);
      setEditingPage(null);
      setOriginalPageId(undefined);
      onNotify(
        payload.status === 'published'
          ? `Published page "/p/${idClean}".`
          : `Saved draft "/p/${idClean}".`
      );
    } catch {
      setCustomError('Failed to save page to Firestore. Check slug uniqueness and limits.');
    } finally {
      setSavingCustom(false);
    }
  };

  const movePageOrder = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= pagesDraft.length) return;
    const copy = [...pagesDraft];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    setPagesDraft(copy.map((item, idx) => ({ ...item, navOrder: idx + 1 })));
  };

  const updateBuiltInRow = (id: string, patch: Partial<BuiltInPageControl>) => {
    setPagesDraft((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleSaveBuiltIn = async (customList?: BuiltInPageControl[]) => {
    const listToSave = customList ?? pagesDraft;
    setSavingBuiltIn(true);
    try {
      await updatePageControl({ pages: listToSave });
      onNotify('Saved built-in page visibility, navigation order, and SEO settings.');
    } catch {
      onNotify('Could not save page control settings.');
    } finally {
      setSavingBuiltIn(false);
    }
  };

  const handleSaveHomepageBlocks = async (event: FormEvent) => {
    event.preventDefault();
    setSavingBlocks(true);
    try {
      await updatePageControl({
        heroMetrics: metricsDraft.filter((m) => m.value.trim() || m.label.trim()),
        clientBrands: brandsDraft.map((b) => b.trim()).filter(Boolean),
        testimonials: testimonialsDraft.filter((t) => t.quote.trim() && t.author.trim()),
      });
      onNotify('Saved homepage KPI metrics, brands, and testimonials.');
    } catch {
      onNotify('Failed to save homepage blocks.');
    } finally {
      setSavingBlocks(false);
    }
  };

  // Full WordPress-Style Editor View (matching AdminPosts)
  if (editingPage) {
    const seoInput = toSeoPageInput(editingPage);
    const wordCount = getPageWordCount(seoInput);
    const autoReadMins = Math.max(1, Math.round(wordCount / 220));
    const currentSeo = mergeEntitySeo(editingPage.seo, 'WebPage');
    const faqItems = (currentSeo.faqs || []).filter((f) => f.question.trim() && f.answer.trim());

    return (
      <div className="space-y-5">
        {/* Sticky Top WordPress/Google Editor Toolbar */}
        <div className="bg-white border border-[#DADCE0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingPage(null);
                setOriginalPageId(undefined);
              }}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5F6368] hover:text-[#202124] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              All pages
            </button>

            <span className="h-4 w-px bg-[#DADCE0]" aria-hidden="true" />

            <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg text-[12.5px]">
              <button
                type="button"
                onClick={() => setEditorMode('edit')}
                className={`px-3 py-1 rounded-md font-medium cursor-pointer ${
                  editorMode === 'edit' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
                }`}
              >
                Write
              </button>
              <button
                type="button"
                onClick={() => setEditorMode('preview')}
                className={`px-3 py-1 rounded-md font-medium cursor-pointer ${
                  editorMode === 'preview' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
                }`}
              >
                Live preview
              </button>
            </div>

            <span className="hidden md:inline text-[12px] text-[#5F6368] tabular-nums">
              {wordCount} words · ~{autoReadMins} min read
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={savingCustom}
              onClick={() => void handleSaveCustomPage('draft')}
              className="h-9 px-4 rounded-full border border-[#DADCE0] bg-white text-[13px] font-medium text-[#3C4043] hover:bg-[#F8F9FA] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              Save draft
            </button>
            <button
              type="button"
              disabled={savingCustom}
              onClick={() => void handleSaveCustomPage('published')}
              className="h-9 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {savingCustom
                ? 'Saving…'
                : originalPageId && editingPage.status === 'published'
                  ? 'Update'
                  : 'Publish'}
            </button>
          </div>
        </div>

        {customError && (
          <div className="rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] px-4 py-2.5 text-[13px] text-[#A50E0E]">
            {customError}
          </div>
        )}

        {editorMode === 'preview' ? (
          <div className="bg-white border border-[#DADCE0] rounded-2xl overflow-hidden max-w-5xl mx-auto">
            <section className="p-8 sm:p-12 border-b border-[#E8EAED]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className={editingPage.heroImage ? 'lg:col-span-7' : 'lg:col-span-9'}>
                  {editingPage.eyebrow && (
                    <p className="text-[13px] font-medium text-[#1A73E8] mb-2.5">
                      {editingPage.eyebrow}
                    </p>
                  )}
                  <h1 className="font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-semibold tracking-[-0.025em] leading-[1.12] text-[#202124]">
                    {editingPage.headline || editingPage.title || 'Untitled page'}
                  </h1>
                  {editingPage.subheadline && (
                    <p className="mt-4 text-[16px] leading-[1.65] text-[#5F6368] max-w-[60ch]">
                      {editingPage.subheadline}
                    </p>
                  )}
                  {editingPage.ctaLabel && (
                    <div className="mt-7">
                      <span className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium">
                        {editingPage.ctaLabel}
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  )}
                </div>
                {editingPage.heroImage && (
                  <div className="lg:col-span-5">
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E8EAED] bg-[#F1F3F4]">
                      <img
                        src={editingPage.heroImage}
                        alt={editingPage.headline || editingPage.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>

            {editingPage.sections.length > 0 && (
              <section className="bg-[#F8F9FA] p-8 sm:p-12 space-y-5">
                {editingPage.sections.map((sec, idx) => (
                  <article
                    key={idx}
                    className="rounded-xl bg-white border border-[#DADCE0] p-6 space-y-2.5"
                  >
                    {sec.heading && (
                      <h2 className="font-display text-[20px] font-semibold text-[#202124]">
                        {sec.heading}
                      </h2>
                    )}
                    {sec.body && (
                      <div className="text-[15px] leading-[1.7] text-[#3C4043] whitespace-pre-line">
                        {sec.body}
                      </div>
                    )}
                  </article>
                ))}
              </section>
            )}

            {faqItems.length > 0 && (
              <section className="p-8 sm:p-12 border-t border-[#E8EAED] space-y-4">
                <h2 className="font-display text-[20px] font-semibold text-[#202124]">
                  Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                  {faqItems.map((faq, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#DADCE0] bg-[#FAFAFA] p-4 space-y-1.5"
                    >
                      <div className="font-semibold text-[14.5px] text-[#202124]">{faq.question}</div>
                      <p className="text-[13.5px] text-[#5F6368] leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Primary WordPress Content & RankMath SEO Column */}
            <div className="lg:col-span-8 space-y-5">
              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Page title
                  </label>
                  <input
                    type="text"
                    value={editingPage.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditingPage((prev) =>
                        prev
                          ? {
                              ...prev,
                              title: val,
                              id: originalPageId ? prev.id : slugify(val),
                            }
                          : prev
                      );
                    }}
                    placeholder="e.g. Enterprise Technical SEO Audit"
                    className="w-full h-12 px-3.5 rounded-lg border border-[#DADCE0] text-[18px] font-semibold text-[#202124]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Permalink {originalPageId ? '(locked for existing page)' : ''}
                  </label>
                  <div className="flex items-center text-[13px] bg-[#F8F9FA] border border-[#DADCE0] rounded-lg px-3.5 h-10">
                    <span className="text-[#5F6368] shrink-0">igdma.com/#/p/</span>
                    <input
                      type="text"
                      value={editingPage.id}
                      readOnly={Boolean(originalPageId)}
                      onChange={(e) =>
                        setEditingPage((prev) =>
                          prev ? { ...prev, id: slugify(e.target.value) } : prev
                        )
                      }
                      placeholder="your-page-slug"
                      className={`flex-1 min-w-0 bg-transparent text-[#1A73E8] font-medium focus:outline-none ${
                        originalPageId ? 'opacity-70 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                      Eyebrow label
                    </label>
                    <input
                      type="text"
                      value={editingPage.eyebrow}
                      onChange={(e) =>
                        setEditingPage((prev) =>
                          prev ? { ...prev, eyebrow: e.target.value } : prev
                        )
                      }
                      placeholder="IGDMA Special Campaign"
                      className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                      Navigation menu label
                    </label>
                    <input
                      type="text"
                      value={editingPage.navLabel}
                      onChange={(e) =>
                        setEditingPage((prev) =>
                          prev ? { ...prev, navLabel: e.target.value } : prev
                        )
                      }
                      placeholder="Short label for header/footer"
                      className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[13.5px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Hero headline (H1)
                  </label>
                  <input
                    type="text"
                    value={editingPage.headline}
                    onChange={(e) =>
                      setEditingPage((prev) =>
                        prev ? { ...prev, headline: e.target.value } : prev
                      )
                    }
                    placeholder="Compelling conversion H1 headline…"
                    className="w-full h-10 px-3.5 rounded-lg border border-[#DADCE0] text-[14.5px] font-medium text-[#202124]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Subheadline / lead summary ({editingPage.subheadline.length}/600)
                  </label>
                  <textarea
                    rows={3}
                    value={editingPage.subheadline}
                    onChange={(e) =>
                      setEditingPage((prev) =>
                        prev ? { ...prev, subheadline: e.target.value } : prev
                      )
                    }
                    placeholder="Concise value proposition displayed under the H1 and used as fallback meta description…"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DADCE0] text-[14px] text-[#202124]"
                  />
                </div>
              </div>

              {/* Page Sections Builder with Up/Down Reorder Controls */}
              <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#E8EAED] flex items-center justify-between">
                  <h3 className="text-[14.5px] font-semibold text-[#202124]">
                    Page sections ({editingPage.sections.length})
                  </h3>
                  {editingPage.sections.length < 20 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingPage((prev) =>
                          prev
                            ? {
                                ...prev,
                                sections: [
                                  ...prev.sections,
                                  {
                                    heading: `${prev.sections.length + 1}. New section`,
                                    body: '',
                                  },
                                ],
                              }
                            : prev
                        )
                      }
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add section
                    </button>
                  )}
                </div>

                <div className="divide-y divide-[#E8EAED]">
                  {editingPage.sections.map((sec, sIdx) => (
                    <div key={sIdx} className="p-5 space-y-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={sec.heading}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditingPage((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    sections: prev.sections.map((s, i) =>
                                      i === sIdx ? { ...s, heading: val } : s
                                    ),
                                  }
                                : prev
                            );
                          }}
                          placeholder="Section heading (H2)"
                          className="flex-1 h-10 px-3 rounded-lg border border-[#DADCE0] text-[14px] font-semibold text-[#202124]"
                        />
                        <button
                          type="button"
                          onClick={() => moveSection(sIdx, -1)}
                          disabled={sIdx === 0}
                          aria-label="Move section up"
                          className="h-10 w-9 rounded-lg border border-[#DADCE0] flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(sIdx, 1)}
                          disabled={sIdx === editingPage.sections.length - 1}
                          aria-label="Move section down"
                          className="h-10 w-9 rounded-lg border border-[#DADCE0] flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPage((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    sections: prev.sections.filter((_, i) => i !== sIdx),
                                  }
                                : prev
                            )
                          }
                          aria-label="Remove section"
                          className="h-10 w-9 rounded-lg border border-[#DADCE0] flex items-center justify-center text-[#D93025] hover:bg-[#FCE8E6] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <textarea
                        rows={4}
                        value={sec.body}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingPage((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  sections: prev.sections.map((s, i) =>
                                    i === sIdx ? { ...s, body: val } : s
                                  ),
                                }
                              : prev
                          );
                        }}
                        placeholder="Write detailed section copy (line breaks are preserved)…"
                        className="w-full px-3 py-2.5 rounded-lg border border-[#DADCE0] text-[13.5px] leading-relaxed text-[#202124]"
                      />
                    </div>
                  ))}
                  {editingPage.sections.length === 0 && (
                    <div className="p-6 text-center text-[13px] text-[#5F6368]">
                      No sections yet. Click &ldquo;Add section&rdquo; above to build page content.
                    </div>
                  )}
                </div>
              </div>

              {/* RankMath Pro+ Full SEO & AI Search Optimizer (Identical to Posts) */}
              <SeoEditorPanel
                mode="page"
                page={seoInput}
                value={currentSeo}
                onChange={(nextSeo: EntitySeo) =>
                  setEditingPage((prev) =>
                    prev
                      ? {
                          ...prev,
                          noindex: !nextSeo.robots.index,
                          seo: nextSeo,
                        }
                      : prev
                  )
                }
                media={media}
              />
            </div>

            {/* Right WordPress Attributes & Settings Rail */}
            <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
              <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3.5 text-[13px]">
                <h3 className="text-[14px] font-semibold text-[#202124]">
                  Publishing &amp; placement
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-[#5F6368]">Status</span>
                  <select
                    value={editingPage.status}
                    onChange={(e) =>
                      setEditingPage((prev) =>
                        prev
                          ? { ...prev, status: e.target.value as 'published' | 'draft' }
                          : prev
                      )
                    }
                    className="h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer text-[#3C4043]">
                  <input
                    type="checkbox"
                    checked={editingPage.showInNav}
                    onChange={(e) =>
                      setEditingPage((prev) =>
                        prev ? { ...prev, showInNav: e.target.checked } : prev
                      )
                    }
                    className="w-4 h-4 accent-[#1A73E8]"
                  />
                  Show in Top Navigation bar
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer text-[#3C4043]">
                  <input
                    type="checkbox"
                    checked={editingPage.showInFooter}
                    onChange={(e) =>
                      setEditingPage((prev) =>
                        prev ? { ...prev, showInFooter: e.target.checked } : prev
                      )
                    }
                    className="w-4 h-4 accent-[#1A73E8]"
                  />
                  Show link in Footer
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer text-[#3C4043]">
                  <input
                    type="checkbox"
                    checked={editingPage.noindex}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setEditingPage((prev) => {
                        if (!prev) return prev;
                        const merged = mergeEntitySeo(prev.seo, 'WebPage');
                        return {
                          ...prev,
                          noindex: checked,
                          seo: {
                            ...merged,
                            robots: { ...merged.robots, index: !checked },
                          },
                        };
                      });
                    }}
                    className="w-4 h-4 accent-[#1A73E8]"
                  />
                  Discourage search engines (noindex)
                </label>

                {originalPageId && (
                  <div className="pt-3 border-t border-[#E8EAED] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        void deleteCustomPage(originalPageId)
                          .then(() => {
                            setEditingPage(null);
                            setOriginalPageId(undefined);
                            onNotify('Page deleted.');
                          })
                          .catch(() => setCustomError('Could not delete page.'));
                      }}
                      className="text-[12.5px] font-medium text-[#D93025] hover:underline cursor-pointer"
                    >
                      Move to trash
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewPath(`/p/${originalPageId}`)}
                      className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      Open live <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              {/* Conversion CTA Card */}
              <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3 text-[13px]">
                <h3 className="text-[14px] font-semibold text-[#202124]">Call to action</h3>
                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Primary CTA label
                  </label>
                  <input
                    type="text"
                    value={editingPage.ctaLabel}
                    onChange={(e) =>
                      setEditingPage((prev) =>
                        prev ? { ...prev, ctaLabel: e.target.value } : prev
                      )
                    }
                    placeholder="Request Free Audit"
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    CTA destination path or URL
                  </label>
                  <input
                    type="text"
                    value={editingPage.ctaPath}
                    onChange={(e) =>
                      setEditingPage((prev) =>
                        prev ? { ...prev, ctaPath: e.target.value } : prev
                      )
                    }
                    placeholder="/contact"
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[12.5px]"
                  />
                </div>
              </div>

              {/* Featured / Hero Image Card */}
              <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3">
                <h3 className="text-[14px] font-semibold text-[#202124]">Featured image</h3>
                {editingPage.heroImage && (
                  <div className="aspect-[16/10] rounded-lg border border-[#E8EAED] overflow-hidden bg-[#F8F9FA]">
                    <img
                      src={editingPage.heroImage}
                      alt="Hero preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <input
                  type="text"
                  value={editingPage.heroImage ?? ''}
                  onChange={(e) =>
                    setEditingPage((prev) =>
                      prev ? { ...prev, heroImage: e.target.value } : prev
                    )
                  }
                  placeholder="https://... or /src/assets/..."
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[12.5px]"
                />
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowMediaPicker((prev) => !prev)}
                    className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                  >
                    {showMediaPicker ? 'Hide media library' : 'Choose from media library'}
                  </button>
                  {editingPage.heroImage && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingPage((prev) => (prev ? { ...prev, heroImage: '' } : prev))
                      }
                      className="text-[12px] text-[#D93025] hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {showMediaPicker && (
                  <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pt-1">
                    {media.map((asset) => (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => {
                          setEditingPage((prev) =>
                            prev ? { ...prev, heroImage: asset.url } : prev
                          );
                          setShowMediaPicker(false);
                        }}
                        className="aspect-square rounded-lg border border-[#DADCE0] overflow-hidden hover:border-[#1A73E8] cursor-pointer"
                        title={asset.label}
                      >
                        <img
                          src={asset.url}
                          alt={asset.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const editingBuiltInTarget = editingBuiltInSeoId
    ? pagesDraft.find((p) => p.id === editingBuiltInSeoId) || null
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124]">
            Pages &amp; Navigation
          </h1>
          <p className="text-[13.5px] text-[#5F6368] mt-0.5">
            {counts.published} published · {counts.draft} drafts · {pagesDraft.length} core routes —
            create new pages and edit full RankMath Pro+ SEO.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCustomEditor()}
          className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13.5px] font-medium hover:bg-[#1765CC] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add new page
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg w-fit text-[13px] overflow-x-auto max-w-full">
        {(
          [
            { id: 'custom', label: `All Pages (${customPages.length})` },
            { id: 'builtin', label: `Core Pages & Menus (${pagesDraft.length})` },
            { id: 'homepage', label: 'Homepage blocks' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSubTab(item.id)}
            className={`px-4 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              subTab === item.id
                ? 'bg-white text-[#202124] shadow-sm'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 1. WordPress-like Pages Manager */}
      {subTab === 'custom' && (
        <div className="space-y-4">
          {/* Filters Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg text-[12.5px]">
              {(
                [
                  { id: 'all', label: `All (${counts.all})` },
                  { id: 'published', label: `Published (${counts.published})` },
                  { id: 'draft', label: `Drafts (${counts.draft})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === tab.id
                      ? 'bg-white text-[#202124] shadow-sm'
                      : 'text-[#5F6368] hover:text-[#202124]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search pages…"
                  className="h-9 pl-9 pr-3 rounded-lg border border-[#DADCE0] bg-white text-[13px] w-52"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'title')}
                className="h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
              >
                <option value="newest">Sort: Recently updated</option>
                <option value="title">Sort: Title A–Z</option>
              </select>
            </div>
          </div>

          {/* Bulk Action Bar */}
          {selectedIds.length > 0 && (
            <div className="bg-[#E8F0FE] border border-[#1A73E8]/25 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[13px]">
              <span className="font-medium text-[#174EA6] tabular-nums">
                {selectedIds.length} selected
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void bulkUpdateCustomPageStatus(selectedIds, 'published')
                      .then(() => {
                        onNotify(`Published ${selectedIds.length} page(s).`);
                        setSelectedIds([]);
                      })
                      .catch(() => onNotify('Bulk publish failed.'));
                  }}
                  className="h-8 px-3 rounded-lg bg-white border border-[#DADCE0] text-[#202124] font-medium hover:bg-[#F8F9FA] cursor-pointer"
                >
                  Publish selected
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void bulkUpdateCustomPageStatus(selectedIds, 'draft')
                      .then(() => {
                        onNotify(`Moved ${selectedIds.length} page(s) to draft.`);
                        setSelectedIds([]);
                      })
                      .catch(() => onNotify('Bulk draft update failed.'));
                  }}
                  className="h-8 px-3 rounded-lg bg-white border border-[#DADCE0] text-[#202124] font-medium hover:bg-[#F8F9FA] cursor-pointer"
                >
                  Move to draft
                </button>
                {confirmBulkDelete ? (
                  <span className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void bulkDeleteCustomPages(selectedIds)
                          .then(() => {
                            onNotify(`Deleted ${selectedIds.length} page(s).`);
                            setSelectedIds([]);
                            setConfirmBulkDelete(false);
                          })
                          .catch(() => onNotify('Bulk delete failed.'));
                      }}
                      className="h-8 px-3 rounded-lg bg-[#D93025] text-white font-medium cursor-pointer"
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmBulkDelete(false)}
                      className="text-[#5F6368] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmBulkDelete(true)}
                    className="h-8 px-3 rounded-lg bg-white border border-[#D93025]/35 text-[#D93025] font-medium hover:bg-[#FCE8E6] cursor-pointer"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          )}

          {/* High-Density WordPress Pages Table */}
          <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[#5F6368] font-medium">
                    <th className="py-2.5 pl-4 pr-2 w-10">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all pages"
                      />
                    </th>
                    <th className="py-2.5 px-3">Title</th>
                    <th className="py-2.5 px-3">URL Slug</th>
                    <th className="py-2.5 px-3">Placement</th>
                    <th className="py-2.5 px-3">SEO Score</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED]">
                  {filteredPages.map((cp) => {
                    const seoRes = analyzePageSeo(
                      toSeoPageInput(cp),
                      seoConfig,
                      settings,
                      posts,
                      services
                    );
                    const scoreCls =
                      seoRes.overallScore >= 80
                        ? 'text-[#1E8E3E]'
                        : seoRes.overallScore >= 55
                          ? 'text-[#B06000]'
                          : 'text-[#D93025]';

                    return (
                      <tr key={cp.id} className="hover:bg-[#F8F9FA]">
                        <td className="py-3 pl-4 pr-2 align-top">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(cp.id)}
                            onChange={() => toggleSelectOne(cp.id)}
                            aria-label={`Select ${cp.title}`}
                          />
                        </td>
                        <td className="py-3 px-3 min-w-[240px]">
                          <button
                            type="button"
                            onClick={() => openCustomEditor(cp)}
                            className="font-semibold text-[#202124] hover:text-[#1A73E8] text-left cursor-pointer block"
                          >
                            {cp.title}
                          </button>
                          <div className="text-[12px] text-[#70757A] mt-0.5 line-clamp-1">
                            {cp.headline || cp.eyebrow}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono text-[12px] text-[#5F6368] whitespace-nowrap">
                          /p/{cp.id}
                        </td>
                        <td className="py-3 px-3 text-[12px] text-[#5F6368] whitespace-nowrap">
                          {[
                            cp.showInNav ? 'Top Nav' : '',
                            cp.showInFooter ? 'Footer' : '',
                            cp.noindex ? 'Noindex' : '',
                          ]
                            .filter(Boolean)
                            .join(' · ') || 'Direct link'}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div>
                            <span className={`font-mono font-semibold tabular-nums ${scoreCls}`}>
                              {seoRes.overallScore}
                            </span>
                            <span className="text-[11px] text-[#70757A] ml-0.5">/100</span>
                          </div>
                          {seoRes.primaryKeyword && (
                            <div className="text-[11px] text-[#5F6368] truncate max-w-[140px]">
                              {seoRes.primaryKeyword}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`font-medium ${
                              cp.status === 'published' ? 'text-[#1E8E3E]' : 'text-[#B06000]'
                            }`}
                          >
                            {cp.status === 'published' ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-3 text-[12.5px]">
                            <button
                              type="button"
                              onClick={() => openCustomEditor(cp)}
                              className="font-medium text-[#1A73E8] hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                void toggleCustomPageStatus(cp.id)
                                  .then(() =>
                                    onNotify(
                                      cp.status === 'published'
                                        ? `Moved "${cp.title}" to draft.`
                                        : `Published "${cp.title}".`
                                    )
                                  )
                                  .catch(() => onNotify('Could not update status.'));
                              }}
                              className="text-[#5F6368] hover:text-[#202124] cursor-pointer"
                            >
                              {cp.status === 'published' ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              title="Duplicate page"
                              onClick={() => {
                                void duplicateCustomPage(cp.id)
                                  .then(() => onNotify(`Duplicated "${cp.title}" as draft.`))
                                  .catch(() => onNotify('Could not duplicate page.'));
                              }}
                              className="text-[#5F6368] hover:text-[#202124] cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Open live page"
                              onClick={() => onPreviewPath(`/p/${cp.id}`)}
                              className="text-[#5F6368] hover:text-[#1A73E8] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteId === cp.id ? (
                              <span className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    void deleteCustomPage(cp.id)
                                      .then(() => {
                                        setConfirmDeleteId(null);
                                        onNotify(`Deleted "${cp.title}".`);
                                      })
                                      .catch(() => onNotify('Failed to delete page.'));
                                  }}
                                  className="font-semibold text-[#D93025] hover:underline cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-[#5F6368] cursor-pointer"
                                >
                                  No
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(cp.id)}
                                className="text-[#D93025] hover:opacity-80 cursor-pointer"
                                title="Delete page"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredPages.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-14 text-center space-y-3 text-[#5F6368]">
                        <p>
                          {customPages.length === 0
                            ? 'No custom WordPress-style pages created yet.'
                            : 'No pages match your current filter or search.'}
                        </p>
                        {customPages.length === 0 && (
                          <button
                            type="button"
                            onClick={() => openCustomEditor()}
                            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            Create your first page
                          </button>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. Core Built-in Pages, Menus & Full RankMath SEO */}
      {subTab === 'builtin' && (
        <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E8EAED] flex flex-wrap items-center justify-between gap-3">
            <div className="text-[13px] text-[#5F6368]">
              Control navigation order, visibility, maintenance states, and full RankMath Pro+ SEO
              for every built-in page.
            </div>
            <button
              type="button"
              disabled={savingBuiltIn}
              onClick={() => void handleSaveBuiltIn()}
              className="inline-flex items-center gap-1.5 h-9 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {savingBuiltIn ? 'Saving…' : 'Save navigation & status'}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[#5F6368] font-medium">
                  <th className="py-2.5 px-4">Order</th>
                  <th className="py-2.5 px-3">Menu label</th>
                  <th className="py-2.5 px-3">Route</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-center">Top Nav</th>
                  <th className="py-2.5 px-3 text-center">Footer</th>
                  <th className="py-2.5 px-3 text-center">Noindex</th>
                  <th className="py-2.5 px-3">SEO Score</th>
                  <th className="py-2.5 px-4 text-right">Options</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAED]">
                {pagesDraft.map((p, idx) => {
                  const seoAnalysis = analyzePageSeo(
                    toBuiltInSeoInput(p),
                    seoConfig,
                    settings,
                    posts,
                    services
                  );
                  const scoreCls =
                    seoAnalysis.overallScore >= 80
                      ? 'text-[#1E8E3E]'
                      : seoAnalysis.overallScore >= 55
                        ? 'text-[#B06000]'
                        : 'text-[#D93025]';

                  return (
                    <Fragment key={p.id}>
                      <tr className="hover:bg-[#F8F9FA]">
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <span className="font-mono text-[12px] text-[#5F6368] w-5 tabular-nums">
                              {p.navOrder}
                            </span>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => movePageOrder(idx, -1)}
                              aria-label={`Move ${p.label} up`}
                              className="p-1 rounded hover:bg-[#E8EAED] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === pagesDraft.length - 1}
                              onClick={() => movePageOrder(idx, 1)}
                              aria-label={`Move ${p.label} down`}
                              className="p-1 rounded hover:bg-[#E8EAED] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                        <td className="py-2.5 px-3 min-w-[160px]">
                          <input
                            type="text"
                            value={p.label}
                            onChange={(e) => updateBuiltInRow(p.id, { label: e.target.value })}
                            className="w-full h-8 px-2.5 rounded-md border border-[#DADCE0] bg-white text-[13px] font-medium"
                          />
                        </td>

                        <td className="py-2.5 px-3 font-mono text-[12px] text-[#5F6368] whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onPreviewPath(p.path)}
                            className="hover:text-[#1A73E8] inline-flex items-center gap-1 cursor-pointer"
                          >
                            {p.path}
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </td>

                        <td className="py-2.5 px-3">
                          <select
                            value={p.status}
                            onChange={(e) =>
                              updateBuiltInRow(p.id, {
                                status: e.target.value as BuiltInPageStatus,
                              })
                            }
                            disabled={p.path === '/'}
                            className={`h-8 px-2.5 rounded-md border border-[#DADCE0] text-[12.5px] font-medium bg-white ${
                              p.status === 'live'
                                ? 'text-[#1E8E3E]'
                                : p.status === 'maintenance'
                                  ? 'text-[#B06000]'
                                  : 'text-[#D93025]'
                            }`}
                          >
                            <option value="live">Live</option>
                            <option value="maintenance">Maintenance</option>
                            <option value="hidden">Hidden</option>
                          </select>
                        </td>

                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={p.showInNav}
                            onChange={(e) => updateBuiltInRow(p.id, { showInNav: e.target.checked })}
                            className="w-4 h-4 accent-[#1A73E8] cursor-pointer"
                          />
                        </td>

                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={p.showInFooter}
                            onChange={(e) =>
                              updateBuiltInRow(p.id, { showInFooter: e.target.checked })
                            }
                            className="w-4 h-4 accent-[#1A73E8] cursor-pointer"
                          />
                        </td>

                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={p.noindex}
                            onChange={(e) => updateBuiltInRow(p.id, { noindex: e.target.checked })}
                            className="w-4 h-4 accent-[#1A73E8] cursor-pointer"
                          />
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className={`font-mono font-semibold tabular-nums ${scoreCls}`}>
                            {seoAnalysis.overallScore}
                          </span>
                          <span className="text-[11px] text-[#70757A] ml-0.5">/100</span>
                        </td>

                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setEditingBuiltInSeoId(p.id)}
                              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              Full SEO
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedPageId((prev) => (prev === p.id ? null : p.id))
                              }
                              className="text-[12.5px] text-[#5F6368] hover:text-[#202124] cursor-pointer"
                            >
                              {expandedPageId === p.id ? 'Hide' : 'Notice'}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {expandedPageId === p.id && (
                        <tr className="bg-[#F8F9FA]">
                          <td colSpan={9} className="px-6 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                                  Custom &lt;title&gt; override (leave blank for default)
                                </label>
                                <input
                                  type="text"
                                  value={p.customTitle}
                                  onChange={(e) =>
                                    updateBuiltInRow(p.id, { customTitle: e.target.value })
                                  }
                                  placeholder={p.defaultTitle}
                                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
                                />
                              </div>
                              <div>
                                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                                  Maintenance message (shown when status is Maintenance)
                                </label>
                                <input
                                  type="text"
                                  value={p.maintenanceMessage}
                                  onChange={(e) =>
                                    updateBuiltInRow(p.id, { maintenanceMessage: e.target.value })
                                  }
                                  placeholder="We are updating this section and will return shortly."
                                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Homepage Content Blocks */}
      {subTab === 'homepage' && (
        <form onSubmit={(e) => void handleSaveHomepageBlocks(e)} className="space-y-5 max-w-4xl">
          {/* Hero Metrics */}
          <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-[#202124]">
                  Homepage KPI metrics row
                </h2>
                <p className="text-[12.5px] text-[#5F6368] mt-0.5">
                  Displayed directly beneath the hero section (up to 8 cards).
                </p>
              </div>
              {metricsDraft.length < 8 && (
                <button
                  type="button"
                  onClick={() =>
                    setMetricsDraft((prev) => [
                      ...prev,
                      { value: '+120%', label: 'Organic ROI', context: 'Across active retainers' },
                    ])
                  }
                  className="text-[13px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  + Add KPI
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {metricsDraft.map((metric, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E8EAED] bg-[#F8F9FA] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium text-[#5F6368]">Metric #{idx + 1}</span>
                    {metricsDraft.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setMetricsDraft((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-[12px] text-[#D93025] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={metric.value}
                      onChange={(e) =>
                        setMetricsDraft((prev) =>
                          prev.map((m, i) => (i === idx ? { ...m, value: e.target.value } : m))
                        )
                      }
                      placeholder="Value (e.g. $48M+)"
                      className="h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px] font-mono"
                    />
                    <input
                      type="text"
                      value={metric.label}
                      onChange={(e) =>
                        setMetricsDraft((prev) =>
                          prev.map((m, i) => (i === idx ? { ...m, label: e.target.value } : m))
                        )
                      }
                      placeholder="Label"
                      className="h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
                    />
                  </div>
                  <input
                    type="text"
                    value={metric.context}
                    onChange={(e) =>
                      setMetricsDraft((prev) =>
                        prev.map((m, i) => (i === idx ? { ...m, context: e.target.value } : m))
                      )
                    }
                    placeholder="Supporting context"
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Client Brands */}
          <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
            <h2 className="text-[15px] font-semibold text-[#202124]">Trusted client brands strip</h2>
            <div className="flex flex-wrap gap-2">
              {brandsDraft.map((brand, idx) => (
                <span
                  key={`${brand}-${idx}`}
                  className="inline-flex items-center gap-2 h-8 px-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] text-[13px] text-[#202124]"
                >
                  {brand}
                  <button
                    type="button"
                    aria-label={`Remove ${brand}`}
                    onClick={() => setBrandsDraft((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-[#5F6368] hover:text-[#D93025] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2 max-w-md">
              <input
                type="text"
                value={brandInput}
                onChange={(e) => setBrandInput(e.target.value)}
                placeholder="Add brand name…"
                className="flex-1 h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
              />
              <button
                type="button"
                onClick={() => {
                  const val = brandInput.trim();
                  if (val && brandsDraft.length < 20) {
                    setBrandsDraft((prev) => [...prev, val]);
                    setBrandInput('');
                  }
                }}
                className="h-9 px-4 rounded-full border border-[#DADCE0] text-[13px] font-medium hover:bg-[#F8F9FA] cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Testimonials */}
          <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#202124]">Featured testimonials</h2>
              {testimonialsDraft.length < 12 && (
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialsDraft((prev) => [
                      ...prev,
                      { quote: '', author: '', role: '', company: '' },
                    ])
                  }
                  className="text-[13px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  + Add testimonial
                </button>
              )}
            </div>

            <div className="space-y-4">
              {testimonialsDraft.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E8EAED] bg-[#F8F9FA] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium text-[#5F6368]">
                      {idx === 0 ? 'Primary Homepage Quote' : `Quote #${idx + 1}`}
                    </span>
                    {testimonialsDraft.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setTestimonialsDraft((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-[12px] text-[#D93025] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={item.quote}
                    onChange={(e) =>
                      setTestimonialsDraft((prev) =>
                        prev.map((t, i) => (i === idx ? { ...t, quote: e.target.value } : t))
                      )
                    }
                    placeholder="Client quote…"
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={item.author}
                      onChange={(e) =>
                        setTestimonialsDraft((prev) =>
                          prev.map((t, i) => (i === idx ? { ...t, author: e.target.value } : t))
                        )
                      }
                      placeholder="Author name"
                      className="h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
                    />
                    <input
                      type="text"
                      value={item.role}
                      onChange={(e) =>
                        setTestimonialsDraft((prev) =>
                          prev.map((t, i) => (i === idx ? { ...t, role: e.target.value } : t))
                        )
                      }
                      placeholder="Role / Title"
                      className="h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
                    />
                    <input
                      type="text"
                      value={item.company}
                      onChange={(e) =>
                        setTestimonialsDraft((prev) =>
                          prev.map((t, i) => (i === idx ? { ...t, company: e.target.value } : t))
                        )
                      }
                      placeholder="Company"
                      className="h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingBlocks}
              className="h-10 px-6 rounded-full bg-[#1A73E8] text-white text-[13.5px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
            >
              {savingBlocks ? 'Saving…' : 'Save homepage blocks'}
            </button>
          </div>
        </form>
      )}

      {/* Full RankMath Pro+ Modal for Core Built-in Pages */}
      {editingBuiltInTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#202124]/50 flex items-center justify-center p-4"
          onClick={() => setEditingBuiltInSeoId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] bg-white border border-[#DADCE0] rounded-2xl shadow-xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E8EAED] flex items-center justify-between bg-[#F8F9FA]">
              <div>
                <h2 className="font-display text-[17px] font-semibold text-[#202124]">
                  RankMath Pro+ SEO — {editingBuiltInTarget.label}
                </h2>
                <p className="text-[12px] text-[#5F6368] font-mono">{editingBuiltInTarget.path}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBuiltInSeoId(null)}
                className="p-1.5 rounded-full hover:bg-[#E8EAED] text-[#5F6368] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <SeoEditorPanel
                mode="page"
                page={toBuiltInSeoInput(editingBuiltInTarget)}
                value={mergeEntitySeo(editingBuiltInTarget.seo, 'WebPage')}
                onChange={(nextSeo) => {
                  updateBuiltInRow(editingBuiltInTarget.id, {
                    seo: nextSeo,
                    noindex: !nextSeo.robots.index,
                    customTitle: nextSeo.metaTitle || editingBuiltInTarget.customTitle,
                  });
                }}
                media={media}
              />
            </div>

            <div className="px-6 py-3.5 border-t border-[#E8EAED] bg-[#F8F9FA] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingBuiltInSeoId(null)}
                className="h-9 px-4 rounded-full border border-[#DADCE0] bg-white text-[13px] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={savingBuiltIn}
                onClick={() => {
                  void handleSaveBuiltIn(pagesDraft).then(() => setEditingBuiltInSeoId(null));
                }}
                className="inline-flex items-center gap-1.5 h-9 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {savingBuiltIn ? 'Saving…' : 'Save page SEO'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

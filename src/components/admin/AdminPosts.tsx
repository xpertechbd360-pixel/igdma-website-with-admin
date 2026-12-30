import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  ExternalLink,
  Eye,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { BLOG_CATEGORIES, BlogCategory } from '../../data/blogData';
import { CmsPost, PostStatus, slugify, useCms } from '../../lib/cmsStore';
import { analyzePostSeo, createDefaultEntitySeo } from '../../lib/seoEngine';
import { SeoEditorPanel } from './seo/SeoEditorPanel';

type PostCategory = Exclude<BlogCategory, 'All' | 'Saved'>;

const POST_CATEGORIES = BLOG_CATEGORIES.filter(
  (c): c is PostCategory => c !== 'All' && c !== 'Saved'
);

interface AdminPostsProps {
  initialCreate?: boolean;
  initialEditId?: string | null;
  onClearInitialCreate?: () => void;
  onPreviewPost: (postId: string) => void;
  onNotify: (message: string) => void;
}

function createEmptyPost(defaultImage: string): CmsPost {
  return {
    id: '',
    category: 'AI Search & GEO',
    publishedDate: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
    readTime: '5 min read',
    featured: false,
    editorsPick: false,
    title: '',
    deck: '',
    excerpt: '',
    author: 'Avijit Shill',
    authorRole: 'Co-Founder, IGDMA',
    authorLocation: 'Gazipur, Bangladesh',
    image: defaultImage,
    quickSummary: ['Add a clear key takeaway for quick readers.'],
    keyStat: {
      value: '+40%',
      label: 'Key outcome metric',
      context: 'Context supporting this headline metric',
    },
    pullQuote: {
      text: 'Share one memorable insight from this article.',
      attribution: 'Avijit Shill, Co-Founder, IGDMA',
    },
    sections: [
      {
        heading: '1. Introduction',
        paragraphs: ['Write your opening paragraph here.'],
      },
    ],
    checklist: ['First actionable step readers can apply right away'],
    topics: ['SEO', 'IGDMA'],
    status: 'draft',
    updatedAt: new Date().toISOString(),
  };
}

function estimateWordCount(post: CmsPost): number {
  const text = [
    post.title,
    post.deck,
    ...post.quickSummary,
    ...post.checklist,
    ...post.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
  ]
    .join(' ')
    .trim();
  if (!text) return 0;
  return text.split(/\s+/).length;
}

export function AdminPosts({
  initialCreate,
  initialEditId,
  onClearInitialCreate,
  onPreviewPost,
  onNotify,
}: AdminPostsProps) {
  const {
    posts,
    services,
    media,
    settings,
    seoConfig,
    savePost,
    deletePost,
    togglePostStatus,
    duplicatePost,
    bulkUpdatePostStatus,
    bulkDeletePosts,
  } = useCms();

  const [statusFilter, setStatusFilter] = useState<'all' | PostStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | PostCategory>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'title' | 'category'>('newest');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const [editing, setEditing] = useState<CmsPost | null>(null);
  const [originalId, setOriginalId] = useState<string | undefined>(undefined);
  const [editorMode, setEditorMode] = useState<'edit' | 'preview'>('edit');
  const [topicsInput, setTopicsInput] = useState('');
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openEditor = (post?: CmsPost) => {
    if (post) {
      setEditing({
        ...post,
        quickSummary: [...post.quickSummary],
        checklist: [...post.checklist],
        topics: [...post.topics],
        sections: post.sections.map((s) => ({ heading: s.heading, paragraphs: [...s.paragraphs] })),
        keyStat: { ...post.keyStat },
        pullQuote: { ...post.pullQuote },
      });
      setOriginalId(post.id);
      setTopicsInput(post.topics.join(', '));
    } else {
      const fresh = createEmptyPost(media[2]?.url || media[0]?.url || '');
      setEditing(fresh);
      setOriginalId(undefined);
      setTopicsInput(fresh.topics.join(', '));
    }
    setEditorMode('edit');
    setFormError(null);
    setShowMediaPicker(false);
  };

  useEffect(() => {
    if (initialCreate) {
      openEditor();
      onClearInitialCreate?.();
    } else if (initialEditId) {
      const target = posts.find((p) => p.id === initialEditId);
      if (target) openEditor(target);
      onClearInitialCreate?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCreate, initialEditId]);

  const counts = useMemo(
    () => ({
      all: posts.length,
      published: posts.filter((p) => p.status === 'published').length,
      draft: posts.filter((p) => p.status === 'draft').length,
    }),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = posts.filter((post) => {
      if (statusFilter !== 'all' && post.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && post.category !== categoryFilter) return false;
      if (q) {
        const hay = `${post.title} ${post.author} ${post.category} ${post.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'title') sorted.sort((a, b) => a.title.localeCompare(b.title));
    else if (sortBy === 'category') sorted.sort((a, b) => a.category.localeCompare(b.category));
    else sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return sorted;
  }, [posts, statusFilter, categoryFilter, search, sortBy]);

  const allSelected =
    filteredPosts.length > 0 && filteredPosts.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredPosts.map((p) => p.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async (targetStatus?: PostStatus) => {
    if (!editing) return;
    const cleanTitle = editing.title.trim();
    if (!cleanTitle) {
      setFormError('Post title is required.');
      return;
    }
    const cleanSlug = originalId || slugify(editing.id || cleanTitle) || `post-${Date.now()}`;
    const parsedTopics = topicsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: CmsPost = {
      ...editing,
      id: cleanSlug,
      title: cleanTitle,
      deck: editing.deck.trim() || editing.excerpt.trim(),
      excerpt: editing.excerpt.trim() || editing.deck.trim(),
      topics: parsedTopics.length > 0 ? parsedTopics : ['SEO'],
      sections: editing.sections
        .map((s) => ({
          heading: s.heading.trim(),
          paragraphs: s.paragraphs.map((p) => p.trim()).filter(Boolean),
        }))
        .filter((s) => s.heading || s.paragraphs.length > 0),
      quickSummary: editing.quickSummary.map((item) => item.trim()).filter(Boolean),
      checklist: editing.checklist.map((item) => item.trim()).filter(Boolean),
      status: targetStatus ?? editing.status,
    };

    setSaving(true);
    try {
      await savePost(payload, originalId);
      setFormError(null);
      onNotify(
        payload.status === 'published'
          ? `Published "${payload.title}".`
          : `Saved draft "${payload.title}".`
      );
      setEditing(null);
      setOriginalId(undefined);
    } catch {
      setFormError('Failed to save post to Firestore. Check permissions and field limits.');
    } finally {
      setSaving(false);
    }
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const next = [...prev.sections];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= next.length) return prev;
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return { ...prev, sections: next };
    });
  };

  if (editing) {
    const wordCount = estimateWordCount(editing);
    const autoReadMins = Math.max(1, Math.round(wordCount / 220));

    return (
      <div className="space-y-5">
        {/* Sticky Google-style Editor Toolbar */}
        <div className="bg-white border border-[#DADCE0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5F6368] hover:text-[#202124] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              All posts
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
              disabled={saving}
              onClick={() => void handleSave('draft')}
              className="h-9 px-4 rounded-full border border-[#DADCE0] bg-white text-[13px] font-medium text-[#3C4043] hover:bg-[#F8F9FA] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              Save draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave('published')}
              className="h-9 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {saving
                ? 'Saving…'
                : originalId && editing.status === 'published'
                  ? 'Update'
                  : 'Publish'}
            </button>
          </div>
        </div>

        {formError && (
          <div className="rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] px-4 py-2.5 text-[13px] text-[#A50E0E]">
            {formError}
          </div>
        )}

        {editorMode === 'preview' ? (
          <article className="bg-white border border-[#DADCE0] rounded-2xl p-6 sm:p-10 max-w-4xl mx-auto space-y-8">
            <div className="space-y-4">
              <div className="text-[13px] text-[#5F6368] flex flex-wrap items-center gap-2">
                <span className="text-[#1A73E8] font-medium">{editing.category}</span>
                <span aria-hidden="true">·</span>
                <span>{editing.publishedDate}</span>
                <span aria-hidden="true">·</span>
                <span>{editing.readTime}</span>
              </div>
              <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.6rem)] font-semibold tracking-[-0.025em] leading-[1.15] text-[#202124]">
                {editing.title || 'Untitled article'}
              </h1>
              <p className="text-[17px] leading-[1.6] text-[#5F6368]">
                {editing.deck || editing.excerpt}
              </p>
              <div className="text-[13.5px] text-[#3C4043] pt-2">
                <strong>{editing.author}</strong>
                {editing.authorRole && ` · ${editing.authorRole}`}
                {editing.authorLocation && ` · ${editing.authorLocation}`}
              </div>
            </div>

            {editing.image && (
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#F1F3F4]">
                <img
                  src={editing.image}
                  alt={editing.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {editing.quickSummary.filter(Boolean).length > 0 && (
              <div className="rounded-xl bg-[#F8F9FA] border border-[#E8EAED] p-5 space-y-2">
                <div className="text-[13px] font-semibold text-[#202124]">Key takeaways</div>
                <ul className="list-disc pl-5 space-y-1.5 text-[14.5px] text-[#3C4043]">
                  {editing.quickSummary.filter(Boolean).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-6">
              {editing.sections.map((sec, idx) => (
                <section key={idx} className="space-y-3">
                  <h2 className="font-display text-[22px] font-semibold text-[#202124]">
                    {sec.heading}
                  </h2>
                  {sec.paragraphs.map((p, pIdx) => (
                    <p key={pIdx} className="text-[16px] leading-[1.7] text-[#3C4043]">
                      {p}
                    </p>
                  ))}
                </section>
              ))}
            </div>

            {editing.pullQuote.text && (
              <blockquote className="rounded-xl bg-[#E8F0FE]/60 p-6 space-y-2">
                <p className="font-display text-[19px] font-medium text-[#174EA6] leading-snug">
                  “{editing.pullQuote.text}”
                </p>
                <footer className="text-[13px] text-[#5F6368]">
                  — {editing.pullQuote.attribution}
                </footer>
              </blockquote>
            )}
          </article>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Primary Content Column */}
            <div className="lg:col-span-8 space-y-5">
              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">Title</label>
                  <input
                    type="text"
                    value={editing.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setEditing((prev) =>
                        prev ? { ...prev, title, id: originalId ? prev.id : slugify(title) } : prev
                      );
                    }}
                    placeholder="Write a clear headline…"
                    className="w-full h-12 px-3.5 rounded-lg border border-[#DADCE0] text-[18px] font-semibold text-[#202124]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    URL slug {originalId ? '(locked for existing post)' : ''}
                  </label>
                  <div className="flex items-center text-[13px] bg-[#F8F9FA] border border-[#DADCE0] rounded-lg px-3.5 h-10">
                    <span className="text-[#5F6368] shrink-0">igdma.com/#/insights/</span>
                    <input
                      type="text"
                      value={editing.id}
                      readOnly={Boolean(originalId)}
                      onChange={(e) =>
                        setEditing((prev) => (prev ? { ...prev, id: e.target.value } : prev))
                      }
                      placeholder="url-slug"
                      className={`flex-1 min-w-0 bg-transparent text-[#1A73E8] font-medium focus:outline-none ${
                        originalId ? 'opacity-70 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Deck / lead summary
                  </label>
                  <textarea
                    rows={2}
                    value={editing.deck}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, deck: e.target.value } : prev))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DADCE0] text-[14px] text-[#202124]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Card excerpt ({editing.excerpt.length}/500)
                  </label>
                  <textarea
                    rows={2}
                    value={editing.excerpt}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, excerpt: e.target.value } : prev))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DADCE0] text-[14px] text-[#202124]"
                  />
                </div>
              </div>

              {/* Sections with Reorder Controls */}
              <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#E8EAED] flex items-center justify-between">
                  <h3 className="text-[14.5px] font-semibold text-[#202124]">
                    Sections ({editing.sections.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing((prev) =>
                        prev
                          ? {
                              ...prev,
                              sections: [
                                ...prev.sections,
                                {
                                  heading: `${prev.sections.length + 1}. New section`,
                                  paragraphs: [''],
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
                </div>

                <div className="divide-y divide-[#E8EAED]">
                  {editing.sections.map((sec, sIdx) => (
                    <div key={sIdx} className="p-5 space-y-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={sec.heading}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditing((prev) =>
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
                          placeholder="Section heading"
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
                          disabled={sIdx === editing.sections.length - 1}
                          aria-label="Move section down"
                          className="h-10 w-9 rounded-lg border border-[#DADCE0] flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditing((prev) =>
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

                      {sec.paragraphs.map((para, pIdx) => (
                        <div key={pIdx} className="flex gap-2 items-start">
                          <textarea
                            rows={3}
                            value={para}
                            onChange={(e) => {
                              const val = e.target.value;
                              setEditing((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      sections: prev.sections.map((s, i) =>
                                        i === sIdx
                                          ? {
                                              ...s,
                                              paragraphs: s.paragraphs.map((p, j) =>
                                                j === pIdx ? val : p
                                              ),
                                            }
                                          : s
                                      ),
                                    }
                                  : prev
                              );
                            }}
                            placeholder="Write paragraph text…"
                            className="flex-1 px-3 py-2 rounded-lg border border-[#DADCE0] text-[13.5px] leading-relaxed text-[#202124]"
                          />
                          {sec.paragraphs.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditing((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        sections: prev.sections.map((s, i) =>
                                          i === sIdx
                                            ? {
                                                ...s,
                                                paragraphs: s.paragraphs.filter(
                                                  (_, j) => j !== pIdx
                                                ),
                                              }
                                            : s
                                        ),
                                      }
                                    : prev
                                )
                              }
                              className="text-[12px] text-[#D93025] hover:underline pt-2 cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          setEditing((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  sections: prev.sections.map((s, i) =>
                                    i === sIdx ? { ...s, paragraphs: [...s.paragraphs, ''] } : s
                                  ),
                                }
                              : prev
                          )
                        }
                        className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                      >
                        + Add paragraph
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Takeaways & Checklist */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[14px] font-semibold text-[#202124]">Quick takeaways</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing((prev) =>
                          prev ? { ...prev, quickSummary: [...prev.quickSummary, ''] } : prev
                        )
                      }
                      className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="space-y-2">
                    {editing.quickSummary.map((item, idx) => (
                      <div key={idx} className="flex gap-1.5">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditing((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    quickSummary: prev.quickSummary.map((t, i) =>
                                      i === idx ? val : t
                                    ),
                                  }
                                : prev
                            );
                          }}
                          className="flex-1 h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditing((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    quickSummary: prev.quickSummary.filter((_, i) => i !== idx),
                                  }
                                : prev
                            )
                          }
                          className="px-2 text-[#D93025] cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[14px] font-semibold text-[#202124]">Action checklist</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing((prev) =>
                          prev ? { ...prev, checklist: [...prev.checklist, ''] } : prev
                        )
                      }
                      className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="space-y-2">
                    {editing.checklist.map((item, idx) => (
                      <div key={idx} className="flex gap-1.5">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditing((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    checklist: prev.checklist.map((t, i) => (i === idx ? val : t)),
                                  }
                                : prev
                            );
                          }}
                          className="flex-1 h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditing((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    checklist: prev.checklist.filter((_, i) => i !== idx),
                                  }
                                : prev
                            )
                          }
                          className="px-2 text-[#D93025] cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Key Stat & Pull Quote */}
              <div className="bg-white border border-[#DADCE0] rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2.5">
                  <h3 className="text-[14px] font-semibold text-[#202124]">Highlight metric</h3>
                  <input
                    type="text"
                    value={editing.keyStat.value}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev
                          ? { ...prev, keyStat: { ...prev.keyStat, value: e.target.value } }
                          : prev
                      )
                    }
                    placeholder="3.2x"
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
                  />
                  <input
                    type="text"
                    value={editing.keyStat.label}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev
                          ? { ...prev, keyStat: { ...prev.keyStat, label: e.target.value } }
                          : prev
                      )
                    }
                    placeholder="Higher share of AI citations"
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
                  />
                  <input
                    type="text"
                    value={editing.keyStat.context}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev
                          ? { ...prev, keyStat: { ...prev.keyStat, context: e.target.value } }
                          : prev
                      )
                    }
                    placeholder="Supporting context"
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
                  />
                </div>
                <div className="space-y-2.5">
                  <h3 className="text-[14px] font-semibold text-[#202124]">Pull quote</h3>
                  <textarea
                    rows={3}
                    value={editing.pullQuote.text}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev
                          ? { ...prev, pullQuote: { ...prev.pullQuote, text: e.target.value } }
                          : prev
                      )
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] text-[13px]"
                  />
                  <input
                    type="text"
                    value={editing.pullQuote.attribution}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev
                          ? {
                              ...prev,
                              pullQuote: { ...prev.pullQuote, attribution: e.target.value },
                            }
                          : prev
                      )
                    }
                    placeholder="Attribution"
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
                  />
                </div>
              </div>

              {/* RankMath Pro+ Inline SEO & AI Search Optimizer */}
              <SeoEditorPanel
                mode="post"
                post={{
                  ...editing,
                  topics: topicsInput
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
                }}
                value={editing.seo || createDefaultEntitySeo('BlogPosting')}
                onChange={(nextSeo) =>
                  setEditing((prev) => (prev ? { ...prev, seo: nextSeo } : prev))
                }
                media={media}
              />
            </div>

            {/* Right Settings Rail */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3.5 text-[13px]">
                <h3 className="text-[14px] font-semibold text-[#202124]">Publishing</h3>
                <div className="flex items-center justify-between">
                  <span className="text-[#5F6368]">Status</span>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, status: e.target.value as PostStatus } : prev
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
                    checked={Boolean(editing.featured)}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, featured: e.target.checked } : prev))
                    }
                  />
                  Featured hero story
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer text-[#3C4043]">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.editorsPick)}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, editorsPick: e.target.checked } : prev
                      )
                    }
                  />
                  Show in Editor’s Picks
                </label>

                {originalId && (
                  <div className="pt-3 border-t border-[#E8EAED] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        void deletePost(originalId)
                          .then(() => {
                            setEditing(null);
                            setOriginalId(undefined);
                            onNotify('Post deleted.');
                          })
                          .catch(() => setFormError('Could not delete post.'));
                      }}
                      className="text-[12.5px] font-medium text-[#D93025] hover:underline cursor-pointer"
                    >
                      Delete post
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewPost(originalId)}
                      className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      Open live <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3 text-[13px]">
                <h3 className="text-[14px] font-semibold text-[#202124]">Category &amp; topics</h3>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, category: e.target.value as PostCategory } : prev
                    )
                  }
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
                >
                  {POST_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={topicsInput}
                  onChange={(e) => setTopicsInput(e.target.value)}
                  placeholder="SEO, AI Overviews, Schema"
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>

              <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-2.5 text-[13px]">
                <h3 className="text-[14px] font-semibold text-[#202124]">Author &amp; date</h3>
                <input
                  type="text"
                  value={editing.author}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, author: e.target.value } : prev))
                  }
                  placeholder="Author name"
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
                <input
                  type="text"
                  value={editing.authorRole}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, authorRole: e.target.value } : prev))
                  }
                  placeholder="Role"
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
                <input
                  type="text"
                  value={editing.authorLocation}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, authorLocation: e.target.value } : prev
                    )
                  }
                  placeholder="Location"
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={editing.publishedDate}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, publishedDate: e.target.value } : prev
                      )
                    }
                    className="h-9 px-3 rounded-lg border border-[#DADCE0]"
                  />
                  <input
                    type="text"
                    value={editing.readTime}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, readTime: e.target.value } : prev))
                    }
                    className="h-9 px-3 rounded-lg border border-[#DADCE0]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditing((prev) =>
                      prev ? { ...prev, readTime: `${autoReadMins} min read` } : prev
                    )
                  }
                  className="text-[12px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  Auto-set read time ({autoReadMins} min)
                </button>
              </div>

              <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3">
                <h3 className="text-[14px] font-semibold text-[#202124]">Featured image</h3>
                {editing.image && (
                  <div className="aspect-[16/10] rounded-lg border border-[#E8EAED] overflow-hidden bg-[#F8F9FA]">
                    <img
                      src={editing.image}
                      alt="Featured preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <input
                  type="text"
                  value={editing.image}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, image: e.target.value } : prev))
                  }
                  placeholder="https://... or /src/assets/..."
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[12.5px]"
                />
                <button
                  type="button"
                  onClick={() => setShowMediaPicker((prev) => !prev)}
                  className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  {showMediaPicker ? 'Hide media library' : 'Choose from media library'}
                </button>
                {showMediaPicker && (
                  <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pt-1">
                    {media.map((asset) => (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => {
                          setEditing((prev) => (prev ? { ...prev, image: asset.url } : prev));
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124]">
            Posts
          </h1>
          <p className="text-[13px] text-[#5F6368] mt-0.5">
            {counts.published} published · {counts.draft} drafts · {counts.all} total articles
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13.5px] font-medium hover:bg-[#1765CC] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New post
        </button>
      </div>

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
              placeholder="Search posts…"
              className="h-9 pl-9 pr-3 rounded-lg border border-[#DADCE0] bg-white text-[13px] w-52"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | PostCategory)}
            className="h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
          >
            <option value="All">All categories</option>
            {POST_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'title' | 'category')}
            className="h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
          >
            <option value="newest">Sort: Recently updated</option>
            <option value="title">Sort: Title A–Z</option>
            <option value="category">Sort: Category</option>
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
                void bulkUpdatePostStatus(selectedIds, 'published')
                  .then(() => {
                    onNotify(`Published ${selectedIds.length} post(s).`);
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
                void bulkUpdatePostStatus(selectedIds, 'draft')
                  .then(() => {
                    onNotify(`Moved ${selectedIds.length} post(s) to draft.`);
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
                    void bulkDeletePosts(selectedIds)
                      .then(() => {
                        onNotify(`Deleted ${selectedIds.length} post(s).`);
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

      {/* High-Density Google Data Table */}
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
                    aria-label="Select all posts"
                  />
                </th>
                <th className="py-2.5 px-3">Title</th>
                <th className="py-2.5 px-3">Author</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">SEO</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAED]">
              {filteredPosts.map((post) => {
                const seoRes = analyzePostSeo(post, seoConfig, settings, posts, services);
                const scoreColor =
                  seoRes.overallScore >= 80
                    ? 'text-[#1E8E3E]'
                    : seoRes.overallScore >= 55
                      ? 'text-[#B06000]'
                      : 'text-[#D93025]';
                return (
                <tr key={post.id} className="hover:bg-[#F8F9FA]">
                  <td className="py-3 pl-4 pr-2 align-top">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(post.id)}
                      onChange={() => toggleSelectOne(post.id)}
                      aria-label={`Select ${post.title}`}
                    />
                  </td>
                  <td className="py-3 px-3 min-w-[260px]">
                    <button
                      type="button"
                      onClick={() => openEditor(post)}
                      className="text-left font-medium text-[#202124] hover:text-[#1A73E8] cursor-pointer block"
                    >
                      {post.title}
                    </button>
                    <div className="text-[12px] text-[#70757A] mt-0.5 flex items-center gap-1.5">
                      <span className="font-mono truncate max-w-[220px]">/{post.id}</span>
                      {post.featured && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-[#B06000]">
                            <Star className="w-3 h-3" />
                            Featured
                          </span>
                        </>
                      )}
                      {post.editorsPick && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Editor’s pick</span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[#3C4043] whitespace-nowrap">{post.author}</td>
                  <td className="py-3 px-3 text-[#5F6368] whitespace-nowrap">{post.category}</td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className={`font-mono font-semibold tabular-nums ${scoreColor}`}>
                      {seoRes.overallScore}
                    </span>
                    <span className="text-[11px] text-[#70757A] ml-0.5">/100</span>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`font-medium ${
                        post.status === 'published' ? 'text-[#1E8E3E]' : 'text-[#B06000]'
                      }`}
                    >
                      {post.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-[#5F6368] whitespace-nowrap tabular-nums">
                    {post.publishedDate}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-3 text-[12.5px]">
                      <button
                        type="button"
                        onClick={() => openEditor(post)}
                        className="font-medium text-[#1A73E8] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void togglePostStatus(post.id)
                            .then(() =>
                              onNotify(
                                post.status === 'published'
                                  ? `Moved "${post.title}" to draft.`
                                  : `Published "${post.title}".`
                              )
                            )
                            .catch(() => onNotify('Could not change status.'));
                        }}
                        className="text-[#5F6368] hover:text-[#202124] cursor-pointer"
                      >
                        {post.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        title="Duplicate post"
                        onClick={() => {
                          void duplicatePost(post.id)
                            .then(() => onNotify(`Duplicated "${post.title}" as draft.`))
                            .catch(() => onNotify('Could not duplicate post.'));
                        }}
                        className="text-[#5F6368] hover:text-[#202124] cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Preview live"
                        onClick={() => onPreviewPost(post.id)}
                        className="text-[#5F6368] hover:text-[#1A73E8] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      {confirmDeleteId === post.id ? (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              void deletePost(post.id)
                                .then(() => {
                                  setConfirmDeleteId(null);
                                  onNotify(`Deleted "${post.title}".`);
                                })
                                .catch(() => onNotify('Could not delete post.'));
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
                          title="Delete post"
                          onClick={() => setConfirmDeleteId(post.id)}
                          className="text-[#D93025] hover:opacity-80 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                );
              })}
              {filteredPosts.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#5F6368]">
                    No posts match your current search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

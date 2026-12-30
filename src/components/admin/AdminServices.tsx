import { useEffect, useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { SERVICE_CATEGORIES, ServiceCategory } from '../../data/agencyData';
import { CmsService, slugify, useCms } from '../../lib/cmsStore';
import { analyzeServiceSeo, createDefaultEntitySeo } from '../../lib/seoEngine';
import { SeoEditorPanel } from './seo/SeoEditorPanel';

const EDIT_CATEGORIES = SERVICE_CATEGORIES.filter(
  (c): c is { id: Exclude<ServiceCategory, 'all'>; label: string } => c.id !== 'all'
);

interface AdminServicesProps {
  initialCreate?: boolean;
  initialEditId?: string | null;
  onClearInitial?: () => void;
  onNotify: (message: string) => void;
  onViewService: (slug: string) => void;
}

function createEmptyService(nextIndex: number): CmsService {
  return {
    id: '',
    index: String(nextIndex).padStart(2, '0'),
    category: 'seo',
    categoryLabel: 'SEO & AI Search',
    title: '',
    shortDescription: '',
    fullDescription: '',
    whoItsFor: '',
    flagship: false,
    metaNote: '',
    deliverables: [''],
    processSteps: [''],
    stack: ['Search Console'],
    timeline: 'Ongoing monthly retainer',
    typicalOutcome: '',
    faq: { question: '', answer: '' },
    enabled: true,
  };
}

export function AdminServices({
  initialCreate,
  initialEditId,
  onClearInitial,
  onNotify,
  onViewService,
}: AdminServicesProps) {
  const { services, media, settings, seoConfig, saveService, deleteService, toggleServiceEnabled } =
    useCms();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Exclude<ServiceCategory, 'all'>>(
    'all'
  );
  const [editing, setEditing] = useState<CmsService | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deliverablesText, setDeliverablesText] = useState('');
  const [processText, setProcessText] = useState('');
  const [stackText, setStackText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const openEditor = (service?: CmsService) => {
    if (service) {
      setEditing({ ...service, faq: { ...service.faq } });
      setDeliverablesText(service.deliverables.join('\n'));
      setProcessText(service.processSteps.join('\n'));
      setStackText(service.stack.join(', '));
      setIsNew(false);
    } else {
      const fresh = createEmptyService(services.length + 1);
      setEditing(fresh);
      setDeliverablesText('');
      setProcessText('');
      setStackText('Search Console, GA4');
      setIsNew(true);
    }
    setFormError(null);
    setShowMediaPicker(false);
  };

  useEffect(() => {
    if (initialCreate) {
      openEditor();
      onClearInitial?.();
    } else if (initialEditId) {
      const found = services.find((s) => s.id === initialEditId);
      if (found) openEditor(found);
      onClearInitial?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCreate, initialEditId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((service) => {
      if (categoryFilter !== 'all' && service.category !== categoryFilter) return false;
      if (q) {
        const hay = `${service.title} ${service.categoryLabel} ${service.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [services, categoryFilter, search]);

  const handleSave = async () => {
    if (!editing) return;
    const cleanTitle = editing.title.trim();
    if (!cleanTitle) {
      setFormError('Service title is required.');
      return;
    }
    const cleanId = isNew ? slugify(editing.id || cleanTitle) || `service-${Date.now()}` : editing.id;
    const matchedCat = EDIT_CATEGORIES.find((c) => c.id === editing.category);
    const payload: CmsService = {
      ...editing,
      id: cleanId,
      title: cleanTitle,
      categoryLabel: matchedCat?.label || editing.categoryLabel,
      shortDescription: editing.shortDescription.trim(),
      fullDescription: editing.fullDescription.trim() || editing.shortDescription.trim(),
      whoItsFor: editing.whoItsFor.trim(),
      metaNote: editing.metaNote.trim(),
      timeline: editing.timeline.trim(),
      typicalOutcome: editing.typicalOutcome.trim(),
      deliverables: deliverablesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      processSteps: processText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      stack: stackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      faq: {
        question: editing.faq.question.trim(),
        answer: editing.faq.answer.trim(),
      },
    };

    setSaving(true);
    try {
      await saveService(payload);
      onNotify(isNew ? `Created service "${payload.title}".` : `Updated "${payload.title}".`);
      setEditing(null);
      setIsNew(false);
      setFormError(null);
    } catch {
      setFormError('Failed to save service to Firestore.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124]">
            Services
          </h1>
          <p className="text-[13px] text-[#5F6368] mt-0.5">
            {services.filter((s) => s.enabled).length} active · {services.length} total agency
            services
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13.5px] font-medium hover:bg-[#1765CC] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New service
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg text-[12.5px] overflow-x-auto no-scrollbar max-w-full">
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                categoryFilter === cat.id
                  ? 'bg-white text-[#202124] shadow-sm'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services…"
            className="h-9 pl-9 pr-3 rounded-lg border border-[#DADCE0] bg-white text-[13px] w-52"
          />
        </div>
      </div>

      {/* Services Table */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[#5F6368] font-medium">
                <th className="py-2.5 px-4 w-14">#</th>
                <th className="py-2.5 px-3">Service</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Timeline</th>
                <th className="py-2.5 px-3">SEO</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAED]">
              {filtered.map((service) => {
                const seoRes = analyzeServiceSeo(service, seoConfig, settings);
                const scoreColor =
                  seoRes.overallScore >= 80
                    ? 'text-[#1E8E3E]'
                    : seoRes.overallScore >= 55
                      ? 'text-[#B06000]'
                      : 'text-[#D93025]';
                return (
                <tr key={service.id} className="hover:bg-[#F8F9FA]">
                  <td className="py-3 px-4 font-mono text-[12px] text-[#5F6368] tabular-nums">
                    {service.index}
                  </td>
                  <td className="py-3 px-3 min-w-[240px]">
                    <button
                      type="button"
                      onClick={() => openEditor(service)}
                      className="font-medium text-[#202124] hover:text-[#1A73E8] text-left cursor-pointer"
                    >
                      {service.title}
                    </button>
                    <div className="text-[12px] text-[#70757A] mt-0.5 max-w-md truncate">
                      {service.shortDescription}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[#5F6368] whitespace-nowrap">
                    {service.categoryLabel}
                  </td>
                  <td className="py-3 px-3 text-[#5F6368] whitespace-nowrap">{service.timeline}</td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className={`font-mono font-semibold tabular-nums ${scoreColor}`}>
                      {seoRes.overallScore}
                    </span>
                    <span className="text-[11px] text-[#70757A] ml-0.5">/100</span>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`font-medium ${
                        service.enabled ? 'text-[#1E8E3E]' : 'text-[#70757A]'
                      }`}
                    >
                      {service.enabled ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-3 text-[12.5px]">
                      <button
                        type="button"
                        onClick={() => openEditor(service)}
                        className="inline-flex items-center gap-1 font-medium text-[#1A73E8] hover:underline cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void toggleServiceEnabled(service.id)
                            .then(() =>
                              onNotify(
                                `${service.enabled ? 'Hidden' : 'Enabled'} "${service.title}".`
                              )
                            )
                            .catch(() => onNotify('Could not update visibility.'));
                        }}
                        className="text-[#5F6368] hover:text-[#202124] cursor-pointer"
                        title={service.enabled ? 'Hide service' : 'Show service'}
                      >
                        {service.enabled ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onViewService(service.id)}
                        className="text-[#5F6368] hover:text-[#1A73E8] cursor-pointer"
                        title="View live page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                      {confirmDeleteId === service.id ? (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              void deleteService(service.id)
                                .then(() => {
                                  setConfirmDeleteId(null);
                                  onNotify(`Deleted "${service.title}".`);
                                })
                                .catch(() => onNotify('Could not delete service.'));
                            }}
                            className="font-semibold text-[#D93025] cursor-pointer"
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
                          onClick={() => setConfirmDeleteId(service.id)}
                          className="text-[#D93025] hover:opacity-80 cursor-pointer"
                          title="Delete service"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5F6368]">
                    No services matched your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Service Editor Drawer */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-[#202124]/45 flex justify-end"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full max-w-2xl bg-white h-full border-l border-[#DADCE0] shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E8EAED] flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold text-[#202124]">
                {isNew ? 'Create service' : `Edit: ${editing.title}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 text-[13px]">
              {formError && (
                <div className="rounded-lg border border-[#D93025]/30 bg-[#FCE8E6] px-3.5 py-2 text-[#A50E0E]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-7">
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={editing.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setEditing((prev) =>
                        prev ? { ...prev, title, id: isNew ? slugify(title) : prev.id } : prev
                      );
                    }}
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">Order</label>
                  <input
                    type="text"
                    value={editing.index}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, index: e.target.value } : prev))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Category
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev
                          ? {
                              ...prev,
                              category: e.target.value as Exclude<ServiceCategory, 'all'>,
                            }
                          : prev
                      )
                    }
                    className="w-full h-9 px-2.5 rounded-lg border border-[#DADCE0] bg-white"
                  >
                    {EDIT_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  URL slug {isNew ? '' : '(locked)'}
                </label>
                <input
                  type="text"
                  value={editing.id}
                  readOnly={!isNew}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, id: e.target.value } : prev))
                  }
                  className={`w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[12.5px] ${
                    !isNew ? 'bg-[#F8F9FA] text-[#5F6368]' : ''
                  }`}
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Short description
                </label>
                <textarea
                  rows={2}
                  value={editing.shortDescription}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, shortDescription: e.target.value } : prev
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Full description
                </label>
                <textarea
                  rows={3}
                  value={editing.fullDescription}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, fullDescription: e.target.value } : prev
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Who it’s for
                  </label>
                  <input
                    type="text"
                    value={editing.whoItsFor}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, whoItsFor: e.target.value } : prev))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Meta note
                  </label>
                  <input
                    type="text"
                    value={editing.metaNote}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, metaNote: e.target.value } : prev))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Timeline
                  </label>
                  <input
                    type="text"
                    value={editing.timeline}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, timeline: e.target.value } : prev))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Typical outcome
                  </label>
                  <input
                    type="text"
                    value={editing.typicalOutcome}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, typicalOutcome: e.target.value } : prev
                      )
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[12px] font-medium text-[#5F6368]">
                    Image URL (optional)
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowMediaPicker((prev) => !prev)}
                    className="text-[12px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                  >
                    {showMediaPicker ? 'Hide library' : 'Pick from library'}
                  </button>
                </div>
                <input
                  type="text"
                  value={editing.image ?? ''}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, image: e.target.value } : prev))
                  }
                  placeholder="https://... or /src/assets/..."
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
                {showMediaPicker && (
                  <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto pt-2">
                    {media.map((asset) => (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => {
                          setEditing((prev) => (prev ? { ...prev, image: asset.url } : prev));
                          setShowMediaPicker(false);
                        }}
                        className="aspect-video rounded-lg border border-[#DADCE0] overflow-hidden hover:border-[#1A73E8] cursor-pointer"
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

              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Deliverables (one per line)
                </label>
                <textarea
                  rows={4}
                  value={deliverablesText}
                  onChange={(e) => setDeliverablesText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Process steps (one per line)
                </label>
                <textarea
                  rows={3}
                  value={processText}
                  onChange={(e) => setProcessText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                  Tech stack (comma separated)
                </label>
                <input
                  type="text"
                  value={stackText}
                  onChange={(e) => setStackText(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#E8EAED]">
                <h3 className="text-[13px] font-semibold text-[#202124]">FAQ entry</h3>
                <input
                  type="text"
                  value={editing.faq.question}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, faq: { ...prev.faq, question: e.target.value } } : prev
                    )
                  }
                  placeholder="Question"
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                />
                <textarea
                  rows={2}
                  value={editing.faq.answer}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, faq: { ...prev.faq, answer: e.target.value } } : prev
                    )
                  }
                  placeholder="Answer"
                  className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.enabled}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, enabled: e.target.checked } : prev))
                    }
                  />
                  Visible on live site
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.flagship)}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, flagship: e.target.checked } : prev))
                    }
                  />
                  Flagship service
                </label>
              </div>

              <div className="pt-3 border-t border-[#E8EAED]">
                <SeoEditorPanel
                  mode="service"
                  service={{
                    ...editing,
                    deliverables: deliverablesText
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean),
                    processSteps: processText
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean),
                  }}
                  value={editing.seo || createDefaultEntitySeo('Service')}
                  onChange={(nextSeo) =>
                    setEditing((prev) => (prev ? { ...prev, seo: nextSeo } : prev))
                  }
                  media={media}
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E8EAED] flex justify-end gap-2 bg-[#F8F9FA]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-9 px-4 rounded-full border border-[#DADCE0] bg-white text-[13px] font-medium text-[#3C4043] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="h-9 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving…' : isNew ? 'Create service' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

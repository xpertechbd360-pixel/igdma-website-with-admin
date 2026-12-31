import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { CaseStudyCategory } from '../../data/agencyData';
import { CmsCaseStudy, slugify, useCms } from '../../lib/cmsStore';

interface AdminCaseStudiesProps {
  initialCreate?: boolean;
  initialEditId?: string | null;
  onClearInitial?: () => void;
  onViewCaseStudy: (id: string) => void;
  onNotify: (message: string) => void;
}

const CATEGORIES: { value: Exclude<CaseStudyCategory, 'all'>; label: string }[] = [
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'saas', label: 'B2B SaaS' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'paid', label: 'Paid & Email' },
];

function createEmptyCaseStudy(defaultImage: string): CmsCaseStudy {
  return {
    id: '',
    client: '',
    industry: '',
    category: 'ecommerce',
    timeframe: '6 Months',
    headline: '',
    challenge: '',
    strategy: '',
    summary: '',
    metricPrimary: '+150%',
    metricPrimaryLabel: 'Organic revenue growth',
    metricSecondary: '+42%',
    metricSecondaryLabel: 'Conversion rate lift',
    servicesUsed: ['Technical & Enterprise SEO'],
    image: defaultImage,
    featured: false,
    enabled: true,
  };
}

export function AdminCaseStudies({
  initialCreate,
  initialEditId,
  onClearInitial,
  onViewCaseStudy,
  onNotify,
}: AdminCaseStudiesProps) {
  const {
    caseStudies,
    services,
    media,
    saveCaseStudy,
    deleteCaseStudy,
    toggleCaseStudyEnabled,
    toggleCaseStudyFeatured,
  } = useCms();

  const [categoryFilter, setCategoryFilter] = useState<CaseStudyCategory>('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<CmsCaseStudy | null>(null);
  const [originalId, setOriginalId] = useState<string | undefined>(undefined);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [servicesInput, setServicesInput] = useState('');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  useEffect(() => {
    if (initialCreate) {
      const fresh = createEmptyCaseStudy(media[0]?.url || '');
      setEditing(fresh);
      setOriginalId(undefined);
      setServicesInput(fresh.servicesUsed.join(', '));
      onClearInitial?.();
    } else if (initialEditId) {
      const found = caseStudies.find((c) => c.id === initialEditId);
      if (found) {
        setEditing({ ...found });
        setOriginalId(found.id);
        setServicesInput(found.servicesUsed.join(', '));
      }
      onClearInitial?.();
    }
  }, [initialCreate, initialEditId, caseStudies, media, onClearInitial]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return caseStudies.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return `${item.client} ${item.industry} ${item.headline} ${item.metricPrimary}`
        .toLowerCase()
        .includes(q);
    });
  }, [caseStudies, categoryFilter, search]);

  const openEditor = (study?: CmsCaseStudy) => {
    if (study) {
      setEditing({ ...study });
      setOriginalId(study.id);
      setServicesInput(study.servicesUsed.join(', '));
    } else {
      const fresh = createEmptyCaseStudy(media[0]?.url || '');
      setEditing(fresh);
      setOriginalId(undefined);
      setServicesInput(fresh.servicesUsed.join(', '));
    }
    setShowMediaPicker(false);
  };

  const handleSave = async () => {
    if (!editing) return;
    if (!editing.client.trim() || !editing.headline.trim()) {
      onNotify('Client name and headline are required.');
      return;
    }
    setSaving(true);
    const parsedServices = servicesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);
    const nextStudy: CmsCaseStudy = {
      ...editing,
      id: slugify(editing.id || editing.client) || `case-${Date.now()}`,
      servicesUsed: parsedServices.length > 0 ? parsedServices : ['Technical & Enterprise SEO'],
    };
    await saveCaseStudy(nextStudy, originalId);
    setSaving(false);
    setEditing(null);
    onNotify(`Saved case study "${nextStudy.client}".`);
  };

  if (editing) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13px] font-medium text-[#3C4043] hover:bg-[#F8F9FA] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              All case studies
            </button>
            <h1 className="font-display text-[20px] font-semibold text-[#202124]">
              {originalId ? `Edit: ${editing.client}` : 'New Case Study'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {originalId && (
              <button
                type="button"
                onClick={() => onViewCaseStudy(originalId)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[#DADCE0] bg-white text-[13px] font-medium text-[#3C4043] hover:bg-[#F8F9FA] cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View live
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="h-9 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving…' : 'Save case study'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-[#DADCE0] rounded-xl p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
                  Client name
                </label>
                <input
                  type="text"
                  value={editing.client}
                  onChange={(e) => setEditing({ ...editing, client: e.target.value })}
                  placeholder="Northfield Hardware"
                  className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
                  URL slug ID
                </label>
                <input
                  type="text"
                  value={editing.id}
                  onChange={(e) => setEditing({ ...editing, id: slugify(e.target.value) })}
                  placeholder="auto-generated-from-client"
                  className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] font-mono text-[13px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
                Outcome headline
              </label>
              <input
                type="text"
                value={editing.headline}
                onChange={(e) => setEditing({ ...editing, headline: e.target.value })}
                placeholder="Scaled non-brand organic revenue by 264% across 42,000 SKUs"
                className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[14px] font-medium focus:border-[#1A73E8] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
                  Industry
                </label>
                <input
                  type="text"
                  value={editing.industry}
                  onChange={(e) => setEditing({ ...editing, industry: e.target.value })}
                  placeholder="Multi-region E-commerce"
                  className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
                  Category
                </label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      category: e.target.value as Exclude<CaseStudyCategory, 'all'>,
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
                  Timeframe
                </label>
                <input
                  type="text"
                  value={editing.timeframe}
                  onChange={(e) => setEditing({ ...editing, timeframe: e.target.value })}
                  placeholder="9 Months"
                  className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
                01. The Challenge
              </label>
              <textarea
                rows={3}
                value={editing.challenge}
                onChange={(e) => setEditing({ ...editing, challenge: e.target.value })}
                className="w-full p-3 rounded-lg border border-[#DADCE0] text-[13.5px] leading-relaxed focus:border-[#1A73E8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
                02. Strategy &amp; Engineering Execution
              </label>
              <textarea
                rows={3}
                value={editing.strategy}
                onChange={(e) => setEditing({ ...editing, strategy: e.target.value })}
                className="w-full p-3 rounded-lg border border-[#DADCE0] text-[13.5px] leading-relaxed focus:border-[#1A73E8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
                03. Verified Outcome Summary
              </label>
              <textarea
                rows={3}
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                className="w-full p-3 rounded-lg border border-[#DADCE0] text-[13.5px] leading-relaxed focus:border-[#1A73E8] focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
              <h2 className="text-[14px] font-semibold text-[#202124]">Visibility &amp; Placement</h2>
              <label className="flex items-center justify-between text-[13.5px] cursor-pointer">
                <span className="text-[#3C4043]">Published on website</span>
                <input
                  type="checkbox"
                  checked={editing.enabled}
                  onChange={(e) => setEditing({ ...editing, enabled: e.target.checked })}
                  className="w-4 h-4 accent-[#1A73E8]"
                />
              </label>
              <label className="flex items-center justify-between text-[13.5px] cursor-pointer">
                <span className="text-[#3C4043]">Spotlight on Homepage</span>
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="w-4 h-4 accent-[#1A73E8]"
                />
              </label>
            </div>

            <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
              <h2 className="text-[14px] font-semibold text-[#202124]">Verified KPI Figures</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] text-[#5F6368] mb-1">Primary metric</label>
                  <input
                    type="text"
                    value={editing.metricPrimary}
                    onChange={(e) => setEditing({ ...editing, metricPrimary: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#5F6368] mb-1">Primary label</label>
                  <input
                    type="text"
                    value={editing.metricPrimaryLabel}
                    onChange={(e) => setEditing({ ...editing, metricPrimaryLabel: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[12.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#5F6368] mb-1">Secondary metric</label>
                  <input
                    type="text"
                    value={editing.metricSecondary}
                    onChange={(e) => setEditing({ ...editing, metricSecondary: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#5F6368] mb-1">Secondary label</label>
                  <input
                    type="text"
                    value={editing.metricSecondaryLabel}
                    onChange={(e) =>
                      setEditing({ ...editing, metricSecondaryLabel: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[12.5px]"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-semibold text-[#202124]">Cover Image</h2>
                <button
                  type="button"
                  onClick={() => setShowMediaPicker((p) => !p)}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  {showMediaPicker ? 'Hide library' : 'Pick from library'}
                </button>
              </div>
              <input
                type="url"
                value={editing.image ?? ''}
                onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                placeholder="/src/assets/images/..."
                className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[12.5px]"
              />
              {editing.image && (
                <img
                  src={editing.image}
                  alt={editing.client}
                  className="w-full aspect-video object-cover rounded-lg border border-[#E8EAED]"
                />
              )}
              {showMediaPicker && (
                <div className="grid grid-cols-3 gap-2 max-h-44 overflow-y-auto pt-1">
                  {media.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        setEditing({ ...editing, image: asset.url });
                        setShowMediaPicker(false);
                      }}
                      className="rounded-lg border border-[#DADCE0] overflow-hidden hover:border-[#1A73E8] cursor-pointer"
                      title={asset.label}
                    >
                      <img src={asset.url} alt={asset.label} className="w-full h-14 object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-2.5">
              <label className="block text-[13px] font-semibold text-[#202124]">
                Channels deployed (comma separated)
              </label>
              <textarea
                rows={2}
                value={servicesInput}
                onChange={(e) => setServicesInput(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-[#DADCE0] text-[12.5px]"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {services.slice(0, 6).map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => {
                      const list = servicesInput
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      if (!list.includes(svc.title)) {
                        setServicesInput([...list, svc.title].join(', '));
                      }
                    }}
                    className="text-[11px] px-2 py-1 rounded border border-[#DADCE0] text-[#5F6368] hover:border-[#1A73E8] hover:text-[#1A73E8] cursor-pointer"
                  >
                    + {svc.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#1A73E8]" />
            Case Studies &amp; Client Proof
          </h1>
          <p className="text-[13.5px] text-[#5F6368] mt-1">
            Publish verified client wins across the Homepage spotlight and the Work &amp; Results
            directory.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New case study
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg overflow-x-auto">
          {([{ value: 'all', label: `All (${caseStudies.length})` }, ...CATEGORIES] as const).map(
            (cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategoryFilter(cat.value)}
                className={`px-3 py-1.5 rounded-md text-[12.5px] font-medium whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat.value
                    ? 'bg-white text-[#202124] shadow-xs'
                    : 'text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                {cat.label}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter case studies..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#DADCE0] text-[13px] focus:border-[#1A73E8] focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#F8F9FA] border-b border-[#E8EAED] text-[#5F6368] font-medium">
                <th className="py-2.5 px-4">Client &amp; headline</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Primary KPI</th>
                <th className="py-2.5 px-3">Spotlight</th>
                <th className="py-2.5 px-3">Visibility</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAED]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#5F6368]">
                    No case studies match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((study) => (
                  <tr key={study.id} className="hover:bg-[#F8F9FA]">
                    <td className="py-3 px-4 min-w-[260px]">
                      <div className="flex items-center gap-3">
                        {study.image && (
                          <img
                            src={study.image}
                            alt=""
                            className="w-12 h-9 rounded object-cover border border-[#E8EAED] shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openEditor(study)}
                            className="font-semibold text-[#202124] hover:text-[#1A73E8] text-left cursor-pointer block truncate"
                          >
                            {study.client}
                          </button>
                          <div className="text-[12px] text-[#5F6368] line-clamp-1">
                            {study.headline}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#5F6368] whitespace-nowrap">
                      {study.industry}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-mono font-semibold text-[#1E8E3E] tabular-nums">
                        {study.metricPrimary}
                      </div>
                      <div className="text-[11px] text-[#70757A]">{study.metricPrimaryLabel}</div>
                    </td>
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => {
                          void toggleCaseStudyFeatured(study.id)
                            .then(() =>
                              onNotify(
                                study.featured
                                  ? `Removed "${study.client}" from Homepage Spotlight.`
                                  : `Featured "${study.client}" on Homepage.`
                              )
                            )
                            .catch(() => onNotify('Could not update case study spotlight.'));
                        }}
                        title="Toggle Homepage Spotlight"
                        className={`inline-flex items-center gap-1 text-[12px] font-medium cursor-pointer ${
                          study.featured ? 'text-[#B06000]' : 'text-[#80868B] hover:text-[#202124]'
                        }`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            study.featured ? 'fill-[#F9AB00] text-[#F9AB00]' : ''
                          }`}
                        />
                        {study.featured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => {
                          void toggleCaseStudyEnabled(study.id)
                            .then(() =>
                              onNotify(
                                study.enabled
                                  ? `Hid "${study.client}" from public site.`
                                  : `Published "${study.client}" live.`
                              )
                            )
                            .catch(() => onNotify('Could not update case study visibility.'));
                        }}
                        className={`inline-flex items-center gap-1 text-[12px] font-medium cursor-pointer ${
                          study.enabled ? 'text-[#1E8E3E]' : 'text-[#5F6368]'
                        }`}
                      >
                        {study.enabled ? (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Live
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Hidden
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewCaseStudy(study.id)}
                          className="p-1.5 rounded text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#E8F0FE] cursor-pointer"
                          title="Preview live page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditor(study)}
                          className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        {confirmDeleteId === study.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              void deleteCaseStudy(study.id)
                                .then(() => {
                                  setConfirmDeleteId(null);
                                  onNotify(`Deleted case study "${study.client}".`);
                                })
                                .catch(() => onNotify('Failed to delete case study.'));
                            }}
                            className="text-[12px] font-semibold text-[#D93025] hover:underline cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(study.id)}
                            className="p-1.5 rounded text-[#5F6368] hover:text-[#D93025] hover:bg-[#FCE8E6] cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

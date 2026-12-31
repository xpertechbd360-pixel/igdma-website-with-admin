import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CmsPopup,
  PopupDeviceTarget,
  PopupFrequency,
  PopupLayout,
  PopupLeadFormMode,
  PopupTargetScope,
  PopupTheme,
  PopupTriggerType,
  slugify,
  useCms,
} from '../../lib/cmsStore';

interface AdminPopupsProps {
  initialCreate?: boolean;
  initialEditId?: string | null;
  onClearInitial?: () => void;
  onNotify: (message: string) => void;
}

const STARTER_TEMPLATES: { label: string; desc: string; data: Partial<CmsPopup> }[] = [
  {
    label: 'Free SEO Audit Modal',
    desc: 'Center dialog · Mini audit capture · 6s delay',
    data: {
      name: 'Free 90-Day SEO Audit',
      layout: 'center_modal',
      theme: 'light',
      eyebrow: 'Complimentary Growth Review',
      headline: 'Get a free 90-day SEO & AI Search audit',
      description:
        'See crawl blockers, keyword gaps, and conversion quick wins across your current funnel.',
      bullets: [
        'Technical SEO & Core Web Vitals snapshot',
        'AI Search (GEO) citation readiness check',
        'Prioritized 90-day revenue roadmap',
      ],
      ctaLabel: 'Send My Audit Plan',
      ctaPath: '/contact',
      dismissLabel: 'Maybe later',
      includeLeadForm: true,
      leadFormMode: 'audit_mini',
      successMessage: 'Request received! Our strategists will email your audit roadmap.',
      showCloseButton: true,
      backdropBlur: true,
      triggerType: 'delay',
      triggerDelaySeconds: 6,
      triggerScrollPercent: 45,
      targetScope: 'all',
      targetPaths: [],
      excludePaths: ['/contact'],
      deviceTarget: 'all',
      frequency: 'once_per_session',
      priority: 20,
    },
  },
  {
    label: 'Exit-Intent Case Study Guide',
    desc: 'Blue accent modal · Email capture · Exit intent',
    data: {
      name: 'Exit-Intent Growth Playbook',
      layout: 'center_modal',
      theme: 'blue_accent',
      eyebrow: 'Before You Leave',
      headline: 'Steal our 2026 B2B & Ecommerce SEO Playbook',
      description:
        'Join 4,200+ marketing leaders getting our quarterly breakdown of winning search & paid campaigns.',
      bullets: [
        'Verified attribution templates',
        'High-converting landing page wireframes',
      ],
      ctaLabel: 'Send Guide',
      ctaPath: '/results',
      dismissLabel: 'No thanks',
      includeLeadForm: true,
      leadFormMode: 'email_only',
      successMessage: 'Subscribed! Check your inbox for the playbook.',
      showCloseButton: true,
      backdropBlur: true,
      triggerType: 'exit_intent',
      triggerDelaySeconds: 4,
      triggerScrollPercent: 40,
      targetScope: 'all',
      targetPaths: [],
      excludePaths: ['/contact'],
      deviceTarget: 'desktop',
      frequency: 'once_per_week',
      priority: 30,
    },
  },
  {
    label: 'Top Promo Banner',
    desc: 'Sticky top bar · Dark slate · Scroll trigger',
    data: {
      name: 'Q4 Retainer Availability Bar',
      layout: 'top_banner',
      theme: 'dark_slate',
      eyebrow: 'Limited Capacity',
      headline: 'Booking 2 new growth retainers for next month',
      description: 'Lock in complimentary technical migration support with quarterly retainers.',
      bullets: [],
      ctaLabel: 'View Pricing',
      ctaPath: '/pricing',
      dismissLabel: 'Dismiss',
      includeLeadForm: false,
      leadFormMode: 'none',
      successMessage: 'Thanks!',
      showCloseButton: true,
      backdropBlur: false,
      triggerType: 'scroll',
      triggerDelaySeconds: 3,
      triggerScrollPercent: 25,
      targetScope: 'all',
      targetPaths: [],
      excludePaths: ['/pricing', '/contact'],
      deviceTarget: 'all',
      frequency: 'once_per_day',
      priority: 10,
    },
  },
];

function createBlankPopup(template?: Partial<CmsPopup>): CmsPopup {
  return {
    id: '',
    name: template?.name ?? 'New Conversion Popup',
    enabled: true,
    priority: template?.priority ?? 10,
    layout: template?.layout ?? 'center_modal',
    theme: template?.theme ?? 'light',
    eyebrow: template?.eyebrow ?? 'IGDMA Offer',
    headline: template?.headline ?? 'Claim your free SEO & paid growth audit',
    description:
      template?.description ??
      'Identify immediate traffic and pipeline wins before scaling budget.',
    bullets: template?.bullets ? [...template.bullets] : ['Technical crawl audit', 'Keyword gap roadmap'],
    image: template?.image ?? '',
    ctaLabel: template?.ctaLabel ?? 'Get Started',
    ctaPath: template?.ctaPath ?? '/contact',
    dismissLabel: template?.dismissLabel ?? 'No thanks',
    includeLeadForm: template?.includeLeadForm ?? true,
    leadFormMode: template?.leadFormMode ?? 'email_only',
    successMessage: template?.successMessage ?? 'Thanks! We will be in touch shortly.',
    showCloseButton: template?.showCloseButton ?? true,
    backdropBlur: template?.backdropBlur ?? true,
    triggerType: template?.triggerType ?? 'delay',
    triggerDelaySeconds: template?.triggerDelaySeconds ?? 5,
    triggerScrollPercent: template?.triggerScrollPercent ?? 45,
    targetScope: template?.targetScope ?? 'all',
    targetPaths: template?.targetPaths ? [...template.targetPaths] : [],
    excludePaths: template?.excludePaths ? [...template.excludePaths] : ['/contact'],
    deviceTarget: template?.deviceTarget ?? 'all',
    frequency: template?.frequency ?? 'once_per_session',
    createdAt: '',
    updatedAt: '',
  };
}

export function AdminPopups({
  initialCreate,
  initialEditId,
  onClearInitial,
  onNotify,
}: AdminPopupsProps) {
  const { popups, savePopup, deletePopup, togglePopupEnabled, media } = useCms();

  const [editing, setEditing] = useState<CmsPopup | null>(null);
  const [originalId, setOriginalId] = useState<string | undefined>(undefined);
  const [targetPathsText, setTargetPathsText] = useState('');
  const [excludePathsText, setExcludePathsText] = useState('');
  const [bulletsText, setBulletsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openEditor = (popup: CmsPopup, existingId?: string) => {
    setEditing({ ...popup, bullets: [...popup.bullets], targetPaths: [...popup.targetPaths], excludePaths: [...popup.excludePaths] });
    setOriginalId(existingId);
    setTargetPathsText(popup.targetPaths.join(', '));
    setExcludePathsText(popup.excludePaths.join(', '));
    setBulletsText(popup.bullets.join('\n'));
    setErrorMsg(null);
  };

  useEffect(() => {
    if (initialCreate) {
      openEditor(createBlankPopup(STARTER_TEMPLATES[0].data));
      onClearInitial?.();
    } else if (initialEditId) {
      const target = popups.find((p) => p.id === initialEditId);
      if (target) openEditor(target, target.id);
      onClearInitial?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCreate, initialEditId]);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    const nameClean = editing.name.trim();
    const idClean = slugify(editing.id.trim() || nameClean) || `popup-${Date.now().toString(36)}`;
    if (!nameClean || !editing.headline.trim()) {
      setErrorMsg('Campaign name and headline are required.');
      return;
    }

    setErrorMsg(null);
    setSaving(true);
    try {
      await savePopup(
        {
          ...editing,
          id: idClean,
          name: nameClean,
          bullets: bulletsText
            .split('\n')
            .map((b) => b.trim())
            .filter(Boolean)
            .slice(0, 8),
          targetPaths: targetPathsText
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean),
          excludePaths: excludePathsText
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean),
        },
        originalId
      );
      setEditing(null);
      onNotify(`Saved popup "${nameClean}".`);
    } catch {
      setErrorMsg('Failed to save popup to Firestore. Check inputs and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (popup: CmsPopup) => {
    const copyId = `${popup.id}-copy-${Date.now().toString(36).slice(-4)}`;
    try {
      await savePopup({
        ...popup,
        id: copyId,
        name: `${popup.name} (Copy)`,
        enabled: false,
      });
      onNotify(`Duplicated "${popup.name}".`);
    } catch {
      onNotify('Could not duplicate popup.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124]">
            Popup Studio
          </h1>
          <p className="text-[13.5px] text-[#5F6368] mt-0.5">
            Build conversion modals, slide-ins, and sticky bars with trigger rules, device filters,
            and live lead capture.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor(createBlankPopup())}
          className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13.5px] font-medium hover:bg-[#1765CC] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New popup
        </button>
      </div>

      {/* Starter Templates */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#202124]">
          <Sparkles className="w-4 h-4 text-[#1A73E8]" />
          Quick-start conversion templates
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {STARTER_TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => openEditor(createBlankPopup(tpl.data))}
              className="text-left rounded-xl border border-[#E8EAED] bg-[#F8F9FA] p-4 hover:border-[#1A73E8] transition-colors cursor-pointer"
            >
              <div className="text-[13.5px] font-semibold text-[#202124]">{tpl.label}</div>
              <div className="text-[12px] text-[#5F6368] mt-1">{tpl.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Popups Table */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[#5F6368] font-medium">
                <th className="py-2.5 px-5">Campaign</th>
                <th className="py-2.5 px-3">Layout</th>
                <th className="py-2.5 px-3">Trigger</th>
                <th className="py-2.5 px-3">Audience</th>
                <th className="py-2.5 px-3">Frequency</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAED]">
              {popups.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#5F6368]">
                    No popups configured yet. Pick a template above or click &ldquo;New popup&rdquo;.
                  </td>
                </tr>
              ) : (
                popups.map((popup) => (
                  <tr key={popup.id} className="hover:bg-[#F8F9FA]">
                    <td className="py-3 px-5">
                      <button
                        type="button"
                        onClick={() => openEditor(popup, popup.id)}
                        className="font-semibold text-[#202124] hover:text-[#1A73E8] text-left cursor-pointer block"
                      >
                        {popup.name}
                      </button>
                      <div className="text-[12px] text-[#5F6368] line-clamp-1">
                        {popup.headline}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#5F6368] whitespace-nowrap">
                      {popup.layout.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-3 text-[#5F6368] whitespace-nowrap">
                      {popup.triggerType === 'delay'
                        ? `After ${popup.triggerDelaySeconds}s`
                        : popup.triggerType === 'scroll'
                          ? `At ${popup.triggerScrollPercent}% scroll`
                          : popup.triggerType.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-3 text-[#5F6368] whitespace-nowrap">
                      {popup.deviceTarget} ·{' '}
                      {popup.targetScope === 'all'
                        ? 'All pages'
                        : `${popup.targetPaths.length} paths`}
                    </td>
                    <td className="py-3 px-3 text-[#5F6368] whitespace-nowrap">
                      {popup.frequency.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => {
                          void togglePopupEnabled(popup.id)
                            .then(() =>
                              onNotify(
                                popup.enabled
                                  ? `Paused "${popup.name}".`
                                  : `Activated "${popup.name}".`
                              )
                            )
                            .catch(() => onNotify('Could not toggle popup status.'));
                        }}
                        className={`inline-flex items-center gap-1 text-[12px] font-medium cursor-pointer ${
                          popup.enabled ? 'text-[#1E8E3E]' : 'text-[#5F6368]'
                        }`}
                      >
                        {popup.enabled ? (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Active
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Paused
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleDuplicate(popup)}
                          className="p-1.5 rounded text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#E8F0FE] cursor-pointer"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditor(popup, popup.id)}
                          className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        {confirmDeleteId === popup.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              void deletePopup(popup.id)
                                .then(() => {
                                  setConfirmDeleteId(null);
                                  onNotify(`Deleted "${popup.name}".`);
                                })
                                .catch(() => onNotify('Failed to delete popup.'));
                            }}
                            className="text-[12px] font-semibold text-[#D93025] hover:underline cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(popup.id)}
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

      {/* Split Editor & Live Preview Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-[#202124]/55 flex items-center justify-center p-3 sm:p-6"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={(e) => void handleSave(e)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl max-h-[92vh] bg-white border border-[#DADCE0] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E8EAED] flex items-center justify-between">
              <div>
                <h2 className="font-display text-[18px] font-semibold text-[#202124]">
                  {originalId ? `Edit popup: ${editing.name}` : 'Create popup campaign'}
                </h2>
                <p className="text-[12px] text-[#5F6368]">
                  Configure content, triggers, targeting rules, and preview live rendering
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
              {/* Left Form Controls */}
              <div className="lg:col-span-7 p-6 space-y-5 text-[13px] border-b lg:border-b-0 lg:border-r border-[#E8EAED]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                      Campaign name *
                    </label>
                    <input
                      type="text"
                      value={editing.name}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev
                            ? {
                                ...prev,
                                name: e.target.value,
                                id: originalId ? prev.id : slugify(e.target.value),
                              }
                            : prev
                        )
                      }
                      className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                      Priority (0–100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={editing.priority}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev ? { ...prev, priority: Number(e.target.value) } : prev
                        )
                      }
                      className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                    />
                  </div>
                </div>

                {/* Layout & Theme */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                      Layout position
                    </label>
                    <select
                      value={editing.layout}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev ? { ...prev, layout: e.target.value as PopupLayout } : prev
                        )
                      }
                      className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
                    >
                      <option value="center_modal">Center modal</option>
                      <option value="bottom_right">Bottom-right slide-in</option>
                      <option value="bottom_left">Bottom-left slide-in</option>
                      <option value="top_banner">Sticky top banner</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                      Surface theme
                    </label>
                    <select
                      value={editing.theme}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev ? { ...prev, theme: e.target.value as PopupTheme } : prev
                        )
                      }
                      className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
                    >
                      <option value="light">Clean White</option>
                      <option value="blue_accent">Google Blue Tint</option>
                      <option value="dark_slate">Dark Slate</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                      Header image
                    </label>
                    <select
                      value={editing.image ?? ''}
                      onChange={(e) =>
                        setEditing((prev) => (prev ? { ...prev, image: e.target.value } : prev))
                      }
                      className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
                    >
                      <option value="">None</option>
                      {media.map((m) => (
                        <option key={m.id} value={m.url}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-3 pt-2 border-t border-[#E8EAED]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editing.eyebrow}
                      onChange={(e) =>
                        setEditing((prev) => (prev ? { ...prev, eyebrow: e.target.value } : prev))
                      }
                      placeholder="Eyebrow tag"
                      className="h-9 px-3 rounded-lg border border-[#DADCE0]"
                    />
                    <input
                      type="text"
                      value={editing.headline}
                      onChange={(e) =>
                        setEditing((prev) => (prev ? { ...prev, headline: e.target.value } : prev))
                      }
                      placeholder="Main headline *"
                      className="h-9 px-3 rounded-lg border border-[#DADCE0]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={editing.description}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, description: e.target.value } : prev
                      )
                    }
                    placeholder="Supporting description…"
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
                  />
                  <div>
                    <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                      Key bullet points (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={bulletsText}
                      onChange={(e) => setBulletsText(e.target.value)}
                      placeholder="Technical SEO audit&#10;Keyword gap roadmap"
                      className="w-full px-3 py-2 rounded-lg border border-[#DADCE0]"
                    />
                  </div>
                </div>

                {/* Lead Capture & CTA */}
                <div className="space-y-3 pt-2 border-t border-[#E8EAED]">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                        Lead capture form
                      </label>
                      <select
                        value={editing.leadFormMode}
                        onChange={(e) => {
                          const mode = e.target.value as PopupLeadFormMode;
                          setEditing((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  leadFormMode: mode,
                                  includeLeadForm: mode !== 'none',
                                }
                              : prev
                          );
                        }}
                        className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
                      >
                        <option value="none">Button CTA only</option>
                        <option value="email_only">Email newsletter subscribe</option>
                        <option value="audit_mini">Mini audit form (CRM Lead)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                        Button CTA label
                      </label>
                      <input
                        type="text"
                        value={editing.ctaLabel}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev ? { ...prev, ctaLabel: e.target.value } : prev
                          )
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                        CTA target path
                      </label>
                      <input
                        type="text"
                        value={editing.ctaPath}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev ? { ...prev, ctaPath: e.target.value } : prev
                          )
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editing.successMessage}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev ? { ...prev, successMessage: e.target.value } : prev
                        )
                      }
                      placeholder="Confirmation message after form submit"
                      className="h-9 px-3 rounded-lg border border-[#DADCE0]"
                    />
                    <input
                      type="text"
                      value={editing.dismissLabel}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev ? { ...prev, dismissLabel: e.target.value } : prev
                        )
                      }
                      placeholder="Dismiss label (e.g. No thanks)"
                      className="h-9 px-3 rounded-lg border border-[#DADCE0]"
                    />
                  </div>
                </div>

                {/* Triggers & Audience */}
                <div className="space-y-3 pt-2 border-t border-[#E8EAED]">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                        Trigger
                      </label>
                      <select
                        value={editing.triggerType}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev
                              ? { ...prev, triggerType: e.target.value as PopupTriggerType }
                              : prev
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-[#DADCE0] bg-white"
                      >
                        <option value="delay">Time delay</option>
                        <option value="scroll">Scroll %</option>
                        <option value="exit_intent">Exit intent</option>
                        <option value="immediate">Immediate</option>
                      </select>
                    </div>

                    {editing.triggerType === 'delay' && (
                      <div>
                        <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                          Delay (sec)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={300}
                          value={editing.triggerDelaySeconds}
                          onChange={(e) =>
                            setEditing((prev) =>
                              prev
                                ? { ...prev, triggerDelaySeconds: Number(e.target.value) }
                                : prev
                            )
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                        />
                      </div>
                    )}

                    {editing.triggerType === 'scroll' && (
                      <div>
                        <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                          Scroll %
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={100}
                          value={editing.triggerScrollPercent}
                          onChange={(e) =>
                            setEditing((prev) =>
                              prev
                                ? { ...prev, triggerScrollPercent: Number(e.target.value) }
                                : prev
                            )
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                        Devices
                      </label>
                      <select
                        value={editing.deviceTarget}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev
                              ? { ...prev, deviceTarget: e.target.value as PopupDeviceTarget }
                              : prev
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-[#DADCE0] bg-white"
                      >
                        <option value="all">All devices</option>
                        <option value="desktop">Desktop only</option>
                        <option value="mobile">Mobile only</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                        Frequency
                      </label>
                      <select
                        value={editing.frequency}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev
                              ? { ...prev, frequency: e.target.value as PopupFrequency }
                              : prev
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-[#DADCE0] bg-white"
                      >
                        <option value="once_per_session">Once per session</option>
                        <option value="once_per_day">Once per day</option>
                        <option value="once_per_week">Once per week</option>
                        <option value="every_visit">Every visit</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                        Page targeting
                      </label>
                      <select
                        value={editing.targetScope}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev
                              ? { ...prev, targetScope: e.target.value as PopupTargetScope }
                              : prev
                          )
                        }
                        className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
                      >
                        <option value="all">All public pages</option>
                        <option value="specific">Specific paths only</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                        Exclude paths (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={excludePathsText}
                        onChange={(e) => setExcludePathsText(e.target.value)}
                        placeholder="/contact, /pricing"
                        className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                      />
                    </div>
                  </div>

                  {editing.targetScope === 'specific' && (
                    <div>
                      <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                        Include only paths (comma-separated, supports * suffix)
                      </label>
                      <input
                        type="text"
                        value={targetPathsText}
                        onChange={(e) => setTargetPathsText(e.target.value)}
                        placeholder="/, /services/*, /pricing"
                        className="w-full h-9 px-3 rounded-lg border border-[#DADCE0]"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-5 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editing.enabled}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev ? { ...prev, enabled: e.target.checked } : prev
                          )
                        }
                        className="w-4 h-4 accent-[#1A73E8]"
                      />
                      <span className="font-medium">Popup enabled</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editing.showCloseButton}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev ? { ...prev, showCloseButton: e.target.checked } : prev
                          )
                        }
                        className="w-4 h-4 accent-[#1A73E8]"
                      />
                      <span>Close (X) button</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editing.backdropBlur}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev ? { ...prev, backdropBlur: e.target.checked } : prev
                          )
                        }
                        className="w-4 h-4 accent-[#1A73E8]"
                      />
                      <span>Backdrop blur</span>
                    </label>
                  </div>
                </div>

                {errorMsg && (
                  <div className="rounded-lg border border-[#D93025]/30 bg-[#FCE8E6] px-3.5 py-2.5 text-[12.5px] text-[#A50E0E]">
                    {errorMsg}
                  </div>
                )}
              </div>

              {/* Right Live Interactive Preview */}
              <div className="lg:col-span-5 bg-[#F1F3F4] p-6 flex flex-col justify-between gap-4">
                <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#5F6368]">
                  Live popup preview ({editing.layout.replace('_', ' ')})
                </div>

                <div className="flex-1 flex items-center justify-center py-4">
                  <div
                    className={`w-full max-w-md rounded-[22px] border shadow-xl overflow-hidden ${
                      editing.theme === 'dark_slate'
                        ? 'bg-[#202124] text-white border-[#3C4043]'
                        : editing.theme === 'blue_accent'
                          ? 'bg-[#E8F0FE] text-[#202124] border-[#1A73E8]/35'
                          : 'bg-white text-[#202124] border-[#DADCE0]'
                    }`}
                  >
                    {editing.image && (
                      <div className="aspect-[16/8] w-full overflow-hidden border-b border-black/10">
                        <img
                          src={editing.image}
                          alt="Popup preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          {editing.eyebrow && (
                            <p
                              className={`text-[11px] font-semibold uppercase tracking-[0.06em] ${
                                editing.theme === 'dark_slate'
                                  ? 'text-[#8AB4F8]'
                                  : 'text-[#1A73E8]'
                              }`}
                            >
                              {editing.eyebrow}
                            </p>
                          )}
                          <h3 className="font-display text-[19px] font-semibold leading-snug mt-0.5">
                            {editing.headline || 'Popup headline preview'}
                          </h3>
                        </div>
                        {editing.showCloseButton && (
                          <span className="p-1 rounded-full opacity-70">
                            <X className="w-4 h-4" />
                          </span>
                        )}
                      </div>

                      {editing.description && (
                        <p
                          className={`text-[13px] leading-relaxed ${
                            editing.theme === 'dark_slate' ? 'text-[#BDC1C6]' : 'text-[#5F6368]'
                          }`}
                        >
                          {editing.description}
                        </p>
                      )}

                      {bulletsText.trim() && (
                        <ul className="space-y-1 text-[12.5px]">
                          {bulletsText
                            .split('\n')
                            .map((b) => b.trim())
                            .filter(Boolean)
                            .slice(0, 4)
                            .map((b, idx) => (
                              <li key={idx} className="flex items-center gap-1.5">
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    editing.theme === 'dark_slate'
                                      ? 'text-[#81C995]'
                                      : 'text-[#1E8E3E]'
                                  }`}
                                />
                                <span>{b}</span>
                              </li>
                            ))}
                        </ul>
                      )}

                      {editing.leadFormMode === 'audit_mini' && (
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="h-8 px-2.5 rounded border border-[#DADCE0] bg-white/90 text-[#70757A] text-[12px] flex items-center">
                            Your name
                          </div>
                          <div className="h-8 px-2.5 rounded border border-[#DADCE0] bg-white/90 text-[#70757A] text-[12px] flex items-center">
                            company.com
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-2 pt-1">
                        {editing.leadFormMode !== 'none' && (
                          <div className="flex-1 h-9 px-3 rounded-lg border border-[#DADCE0] bg-white/95 text-[#70757A] text-[12.5px] flex items-center">
                            Work email *
                          </div>
                        )}
                        <span className="h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[12.5px] font-medium inline-flex items-center gap-1 shrink-0">
                          {editing.ctaLabel || 'Submit'}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-[12px] text-[#5F6368] border-t border-[#DADCE0] pt-3">
                  Trigger: <strong>{editing.triggerType.replace('_', ' ')}</strong> · Frequency:{' '}
                  <strong>{editing.frequency.replace(/_/g, ' ')}</strong> · Device:{' '}
                  <strong>{editing.deviceTarget}</strong>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E8EAED] bg-[#F8F9FA] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-9 px-4 rounded-full border border-[#DADCE0] bg-white text-[13px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-9 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving…' : 'Save popup'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

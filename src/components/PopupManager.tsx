import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { CmsPopup, useCms } from '../lib/cmsStore';

interface PopupManagerProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const STORAGE_PREFIX = 'igdma_popup_';

function isFrequencyEligible(popup: CmsPopup, dismissedIds: Set<string>): boolean {
  if (dismissedIds.has(popup.id)) return false;
  if (popup.frequency === 'every_visit') return true;

  try {
    if (popup.frequency === 'once_per_session') {
      return !window.sessionStorage.getItem(`${STORAGE_PREFIX}${popup.id}`);
    }
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${popup.id}`);
    if (!raw) return true;
    const lastSeen = Number(raw);
    if (!Number.isFinite(lastSeen)) return true;
    const elapsedMs = Date.now() - lastSeen;
    const dayMs = 24 * 60 * 60 * 1000;
    if (popup.frequency === 'once_per_day') return elapsedMs >= dayMs;
    if (popup.frequency === 'once_per_week') return elapsedMs >= 7 * dayMs;
  } catch {
    return true;
  }
  return true;
}

function markPopupSeen(popup: CmsPopup) {
  try {
    if (popup.frequency === 'once_per_session') {
      window.sessionStorage.setItem(`${STORAGE_PREFIX}${popup.id}`, String(Date.now()));
    } else if (popup.frequency === 'once_per_day' || popup.frequency === 'once_per_week') {
      window.localStorage.setItem(`${STORAGE_PREFIX}${popup.id}`, String(Date.now()));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function matchesPathList(path: string, patterns: string[]): boolean {
  const normalized = path.replace(/\/+$/, '') || '/';
  return patterns.some((raw) => {
    const p = raw.trim().replace(/\/+$/, '') || '/';
    if (!p) return false;
    if (p.endsWith('*')) {
      return normalized.startsWith(p.slice(0, -1));
    }
    return normalized === p;
  });
}

export function PopupManager({ currentPath, onNavigate }: PopupManagerProps) {
  const { activePopups, addSubscriber, addLead, recordPageEvent } = useCms();

  const [visiblePopupId, setVisiblePopupId] = useState<string | null>(null);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => new Set());
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  // Embedded form state
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadWebsite, setLeadWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const candidate = useMemo(() => {
    if (currentPath.startsWith('/admin')) return null;

    const sorted = [...activePopups].sort((a, b) => b.priority - a.priority);
    for (const popup of sorted) {
      if (popup.deviceTarget === 'mobile' && !isMobile) continue;
      if (popup.deviceTarget === 'desktop' && isMobile) continue;
      if (popup.excludePaths.length > 0 && matchesPathList(currentPath, popup.excludePaths)) {
        continue;
      }
      if (popup.targetScope === 'specific') {
        if (popup.targetPaths.length === 0 || !matchesPathList(currentPath, popup.targetPaths)) {
          continue;
        }
      }
      if (!isFrequencyEligible(popup, dismissedIds)) continue;
      return popup;
    }
    return null;
  }, [activePopups, currentPath, isMobile, dismissedIds]);

  const activePopup = useMemo(
    () => (visiblePopupId ? activePopups.find((p) => p.id === visiblePopupId) ?? null : null),
    [visiblePopupId, activePopups]
  );

  useEffect(() => {
    setVisiblePopupId(null);
    setSubmitted(false);
    setFormError(null);
    setLeadName('');
    setLeadEmail('');
    setLeadWebsite('');

    if (!candidate) return;

    const show = () => {
      setVisiblePopupId(candidate.id);
      markPopupSeen(candidate);
    };

    if (candidate.triggerType === 'immediate') {
      const id = window.setTimeout(show, 250);
      return () => window.clearTimeout(id);
    }

    if (candidate.triggerType === 'delay') {
      const ms = Math.max(0, candidate.triggerDelaySeconds) * 1000;
      const id = window.setTimeout(show, ms);
      return () => window.clearTimeout(id);
    }

    if (candidate.triggerType === 'scroll') {
      const onScroll = () => {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const pct = (window.scrollY / maxScroll) * 100;
        if (pct >= candidate.triggerScrollPercent) {
          show();
          window.removeEventListener('scroll', onScroll);
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    if (candidate.triggerType === 'exit_intent') {
      const onMouseLeave = (event: MouseEvent) => {
        if (event.clientY <= 8) {
          show();
          document.removeEventListener('mouseleave', onMouseLeave);
        }
      };
      document.addEventListener('mouseleave', onMouseLeave);
      return () => document.removeEventListener('mouseleave', onMouseLeave);
    }
  }, [candidate]);

  if (!activePopup) return null;

  const dismiss = () => {
    markPopupSeen(activePopup);
    setDismissedIds((prev) => new Set(prev).add(activePopup.id));
    setVisiblePopupId(null);
  };

  const handleCta = () => {
    void recordPageEvent(currentPath, 'cta_click');
    dismiss();
    if (activePopup.ctaPath) {
      onNavigate(activePopup.ctaPath);
    }
  };

  const handleFormSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const cleanedEmail = leadEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      if (activePopup.leadFormMode === 'audit_mini') {
        await addLead({
          name: leadName.trim() || cleanedEmail.split('@')[0],
          email: cleanedEmail,
          website: leadWebsite.trim() || 'Not specified',
          services: ['Technical & Enterprise SEO'],
          budget: 'Free Audit Inquiry',
          message: `Submitted via popup "${activePopup.name}" on ${currentPath}`,
          source: 'Popup',
          status: 'New',
        });
      } else {
        await addSubscriber(cleanedEmail, `Popup: ${activePopup.name}`, currentPath);
      }
      setSubmitted(true);
      markPopupSeen(activePopup);
    } catch {
      setFormError('Could not submit right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const themeClasses =
    activePopup.theme === 'dark_slate'
      ? 'bg-[#202124] text-white border-[#3C4043]'
      : activePopup.theme === 'blue_accent'
        ? 'bg-[#E8F0FE] text-[#202124] border-[#1A73E8]/35'
        : 'bg-white text-[#202124] border-[#DADCE0]';

  const mutedTextClass =
    activePopup.theme === 'dark_slate' ? 'text-[#BDC1C6]' : 'text-[#5F6368]';

  const inputClass =
    activePopup.theme === 'dark_slate'
      ? 'bg-[#303134] border-[#5F6368] text-white placeholder:text-[#9AA0A6]'
      : 'bg-white border-[#DADCE0] text-[#202124] placeholder:text-[#70757A]';

  if (activePopup.layout === 'top_banner') {
    return (
      <div
        role="dialog"
        aria-label={activePopup.name}
        className={`fixed top-0 inset-x-0 z-50 border-b shadow-lg px-4 py-3 ${themeClasses}`}
      >
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            {activePopup.eyebrow && (
              <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#1A73E8]">
                {activePopup.eyebrow}
              </span>
            )}
            <span className="font-display text-[15px] font-semibold">{activePopup.headline}</span>
            {activePopup.description && (
              <span className={`text-[13px] ${mutedTextClass}`}>{activePopup.description}</span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {activePopup.ctaLabel && (
              <button
                type="button"
                onClick={handleCta}
                className="h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] cursor-pointer"
              >
                {activePopup.ctaLabel}
              </button>
            )}
            {activePopup.showCloseButton && (
              <button
                type="button"
                aria-label="Close popup"
                onClick={dismiss}
                className={`p-1.5 rounded-full hover:bg-black/10 cursor-pointer ${mutedTextClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const cardBody = (
    <div
      className={`relative rounded-[24px] border shadow-2xl overflow-hidden ${themeClasses} ${
        activePopup.layout === 'center_modal' ? 'w-full max-w-lg' : 'w-full max-w-[360px]'
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      {activePopup.image && (
        <div className="aspect-[16/8] w-full overflow-hidden border-b border-black/10">
          <img
            src={activePopup.image}
            alt={activePopup.headline}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            {activePopup.eyebrow && (
              <p
                className={`text-[12px] font-semibold uppercase tracking-[0.06em] ${
                  activePopup.theme === 'dark_slate' ? 'text-[#8AB4F8]' : 'text-[#1A73E8]'
                }`}
              >
                {activePopup.eyebrow}
              </p>
            )}
            <h2 className="font-display text-[21px] font-semibold tracking-[-0.02em] leading-[1.2]">
              {activePopup.headline}
            </h2>
          </div>

          {activePopup.showCloseButton && (
            <button
              type="button"
              aria-label="Close popup"
              onClick={dismiss}
              className={`p-1.5 rounded-full hover:bg-black/10 shrink-0 cursor-pointer ${mutedTextClass}`}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {activePopup.description && (
          <p className={`text-[14px] leading-[1.6] ${mutedTextClass}`}>{activePopup.description}</p>
        )}

        {activePopup.bullets.length > 0 && (
          <ul className="space-y-1.5 text-[13px]">
            {activePopup.bullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    activePopup.theme === 'dark_slate' ? 'text-[#81C995]' : 'text-[#1E8E3E]'
                  }`}
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        )}

        {submitted ? (
          <div className="rounded-xl bg-[#1E8E3E]/15 border border-[#1E8E3E]/30 p-3.5 text-[13.5px] font-medium text-[#1E8E3E] flex items-center justify-between gap-3">
            <span>{activePopup.successMessage}</span>
            <button type="button" onClick={dismiss} className="underline text-[12.5px] cursor-pointer">
              Close
            </button>
          </div>
        ) : activePopup.includeLeadForm && activePopup.leadFormMode !== 'none' ? (
          <form onSubmit={(e) => void handleFormSubmit(e)} noValidate className="space-y-2.5 pt-1">
            {activePopup.leadFormMode === 'audit_mini' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your name"
                  className={`h-10 px-3.5 rounded-lg border text-[13px] ${inputClass}`}
                />
                <input
                  type="text"
                  value={leadWebsite}
                  onChange={(e) => setLeadWebsite(e.target.value)}
                  placeholder="company.com"
                  className={`h-10 px-3.5 rounded-lg border text-[13px] ${inputClass}`}
                />
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                placeholder="Work email *"
                className={`flex-1 h-10 px-3.5 rounded-lg border text-[13px] ${inputClass}`}
              />
              <button
                type="submit"
                disabled={submitting}
                className="h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13.5px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer shrink-0 inline-flex items-center justify-center gap-1.5"
              >
                {submitting ? 'Sending…' : activePopup.ctaLabel || 'Submit'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {formError && <p className="text-[12px] text-[#D93025]">{formError}</p>}
          </form>
        ) : (
          <div className="pt-2 flex flex-wrap items-center gap-3">
            {activePopup.ctaLabel && (
              <button
                type="button"
                onClick={handleCta}
                className="h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13.5px] font-medium hover:bg-[#1765CC] cursor-pointer inline-flex items-center gap-1.5"
              >
                {activePopup.ctaLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {activePopup.dismissLabel && (
              <button
                type="button"
                onClick={dismiss}
                className={`text-[13px] font-medium hover:underline cursor-pointer ${mutedTextClass}`}
              >
                {activePopup.dismissLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (activePopup.layout === 'bottom_right' || activePopup.layout === 'bottom_left') {
    return (
      <div
        role="dialog"
        aria-label={activePopup.name}
        className={`fixed bottom-5 z-50 px-4 sm:px-0 ${
          activePopup.layout === 'bottom_right' ? 'right-0 sm:right-5' : 'left-0 sm:left-5'
        }`}
      >
        {cardBody}
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activePopup.name}
      onClick={dismiss}
      className={`fixed inset-0 z-50 bg-[#202124]/50 flex items-center justify-center p-4 ${
        activePopup.backdropBlur ? 'backdrop-blur-xs' : ''
      }`}
    >
      {cardBody}
    </div>
  );
}

import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Download, RefreshCw, RotateCcw, Upload } from 'lucide-react';
import { SiteSettings, useCms } from '../../lib/cmsStore';

type SettingsTab = 'brand' | 'contact' | 'data';

interface AdminSettingsProps {
  onNotify: (message: string) => void;
}

export function AdminSettings({ onNotify }: AdminSettingsProps) {
  const {
    settings,
    projectId,
    posts,
    services,
    caseStudies,
    customPages,
    popups,
    leads,
    subscribers,
    redirects,
    media,
    firestoreSeeded,
    updateSettings,
    exportBackupJson,
    importBackupJson,
    resetToDefaults,
    refreshAdminData,
  } = useCms();

  const [tab, setTab] = useState<SettingsTab>('brand');
  const [draft, setDraft] = useState<SiteSettings>({ ...settings });
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    setDraft({ ...settings });
  }, [settings]);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateSettings(draft);
      onNotify('Saved site settings to Firestore.');
    } catch {
      onNotify('Failed to save settings. Check email format and permissions.');
    } finally {
      setSaving(false);
    }
  };

  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        void importBackupJson(reader.result).then((res) => {
          if (!res.ok) {
            setImportError(res.error ?? 'Import failed.');
          } else {
            setImportError(null);
            onNotify('Restored CMS backup JSON into Firestore.');
          }
        });
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleSyncAndVerify = async () => {
    setVerifying(true);
    try {
      await resetToDefaults();
      await refreshAdminData();
      onNotify('Firestore defaults verified and synced cleanly.');
    } catch {
      onNotify('Could not complete Firestore verification.');
    } finally {
      setVerifying(false);
    }
  };

  const field = (key: keyof SiteSettings, label: string, placeholder?: string) => (
    <div>
      <label className="block text-[12px] font-medium text-[#5F6368] mb-1">{label}</label>
      <input
        type="text"
        value={draft[key]}
        onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
        placeholder={placeholder}
        className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] bg-white text-[13.5px] text-[#202124]"
      />
    </div>
  );

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124]">
          Settings
        </h1>
        <p className="text-[13.5px] text-[#5F6368] mt-1">
          Changes sync live across your header, footer, homepage hero, and contact page via
          Firestore.
        </p>
      </div>

      {/* Google-style Segmented Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg w-fit text-[13px]">
        {(
          [
            { id: 'brand', label: 'Brand & hero' },
            { id: 'contact', label: 'Contact & social' },
            { id: 'data', label: 'Backup & diagnostics' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-white text-[#202124] shadow-sm'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab !== 'data' ? (
        <form onSubmit={(e) => void handleSave(e)} className="space-y-5">
          {tab === 'brand' && (
            <>
              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
                <h2 className="text-[15px] font-semibold text-[#202124]">Brand identity</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {field('brandName', 'Brand wordmark')}
                  {field('domain', 'Primary domain')}
                  {field('fullName', 'Full agency name')}
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Tagline / meta description
                  </label>
                  <textarea
                    rows={2}
                    value={draft.tagline}
                    onChange={(e) => setDraft((prev) => ({ ...prev, tagline: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] text-[13.5px]"
                  />
                </div>
              </div>

              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
                <h2 className="text-[15px] font-semibold text-[#202124]">Homepage hero</h2>
                {field('heroEyebrow', 'Eyebrow label')}
                {field('heroHeadline', 'Main headline (H1)')}
                <div>
                  <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
                    Subheadline copy
                  </label>
                  <textarea
                    rows={3}
                    value={draft.heroSubheadline}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, heroSubheadline: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DADCE0] text-[13.5px]"
                  />
                </div>

                {/* Live Hero Preview */}
                <div className="pt-4 mt-2 border-t border-[#E8EAED] space-y-1.5">
                  <div className="text-[12px] font-medium text-[#1A73E8]">{draft.heroEyebrow}</div>
                  <div className="font-display text-[22px] font-semibold text-[#202124] leading-tight">
                    {draft.heroHeadline}
                  </div>
                  <p className="text-[13.5px] text-[#5F6368] leading-relaxed">
                    {draft.heroSubheadline}
                  </p>
                </div>
              </div>
            </>
          )}

          {tab === 'contact' && (
            <>
              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
                <h2 className="text-[15px] font-semibold text-[#202124]">
                  Contact &amp; location
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {field('email', 'Public email address')}
                  {field('phone', 'Display phone number')}
                  {field('whatsappDisplay', 'WhatsApp display number')}
                  {field('whatsappUrl', 'WhatsApp link URL')}
                  {field('address', 'Office address')}
                  {field('officeHours', 'Office hours')}
                </div>
              </div>

              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
                <h2 className="text-[15px] font-semibold text-[#202124]">Social profiles</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {field('facebook', 'Facebook URL')}
                  {field('instagram', 'Instagram URL')}
                  {field('youtube', 'YouTube URL')}
                  {field('pinterest', 'Pinterest URL')}
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-6 rounded-full bg-[#1A73E8] text-white text-[13.5px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving…' : 'Save settings'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          {/* Firestore Sync & Health Diagnostics */}
          <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-semibold text-[#202124]">
                  Firestore sync &amp; health diagnostics
                </h2>
                <p className="text-[13px] text-[#5F6368] mt-0.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1E8E3E]" />
                  <span>
                    Project <strong className="font-mono text-[#202124]">{projectId}</strong> ·{' '}
                    {firestoreSeeded ? 'Database initialized' : 'Ready to seed'}
                  </span>
                </p>
              </div>
              <button
                type="button"
                disabled={verifying}
                onClick={() => void handleSyncAndVerify()}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-[#1A73E8] text-[13px] font-medium text-[#1A73E8] hover:bg-[#E8F0FE]/60 disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
                {verifying ? 'Verifying…' : 'Sync & verify defaults'}
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-1">
              {[
                { label: 'Posts', count: posts.length },
                { label: 'Services', count: services.length },
                { label: 'Case Studies', count: caseStudies.length },
                { label: 'Custom Pages', count: customPages.length },
                { label: 'Popups', count: popups.length },
                { label: 'CRM Leads', count: leads.length },
                { label: 'Subscribers', count: subscribers.length },
                { label: 'Redirects', count: redirects.length },
                { label: 'Media Assets', count: media.length },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-[#E8EAED] bg-[#F8F9FA] px-3.5 py-2.5"
                >
                  <div className="text-[11.5px] text-[#5F6368]">{stat.label}</div>
                  <div className="font-display text-[20px] font-semibold text-[#202124] tabular-nums mt-0.5">
                    {stat.count}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Backup, Import & Reset */}
          <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-[15px] font-semibold text-[#202124]">
                Backup, import &amp; Firestore reset
              </h2>
              <p className="text-[13.5px] text-[#5F6368] mt-1 leading-relaxed">
                Your posts, services, custom pages, popups, media references, settings, and CRM
                leads are stored in Cloud Firestore project{' '}
                <span className="font-mono text-[#202124]">{projectId}</span>. Export a JSON
                snapshot before large updates.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  exportBackupJson();
                  onNotify('Downloaded full JSON backup.');
                }}
                className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full border border-[#1A73E8] bg-white text-[13px] font-medium text-[#1A73E8] hover:bg-[#E8F0FE]/60 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export JSON backup
              </button>

              <label className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full border border-[#DADCE0] bg-white text-[13px] font-medium text-[#3C4043] hover:bg-[#F8F9FA] cursor-pointer">
                <Upload className="w-4 h-4" />
                Import backup JSON
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImport}
                  className="sr-only"
                />
              </label>

              {confirmReset ? (
                <div className="inline-flex items-center gap-2 text-[13px]">
                  <button
                    type="button"
                    onClick={() => {
                      void resetToDefaults()
                        .then(() => {
                          setConfirmReset(false);
                          onNotify('Re-seeded default content to Firestore.');
                        })
                        .catch(() => onNotify('Failed to re-seed defaults.'));
                    }}
                    className="h-10 px-4 rounded-full bg-[#D93025] text-white font-medium cursor-pointer"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="h-10 px-4 rounded-full border border-[#DADCE0] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full border border-[#D93025]/35 bg-white text-[13px] font-medium text-[#D93025] hover:bg-[#FCE8E6]/60 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset to defaults
                </button>
              )}
            </div>

            {importError && <p className="text-[13px] text-[#D93025]">{importError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}


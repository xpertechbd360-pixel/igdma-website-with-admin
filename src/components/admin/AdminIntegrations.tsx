import { useEffect, useState } from 'react';
import {
  Bell,
  Code2,
  Megaphone,
  Plus,
  Save,
  Sliders,
  Trash2,
} from 'lucide-react';
import { IntegrationsConfig, useCms } from '../../lib/cmsStore';

interface AdminIntegrationsProps {
  onNotify: (message: string) => void;
}

export function AdminIntegrations({ onNotify }: AdminIntegrationsProps) {
  const { integrations, updateIntegrations } = useCms();
  const [form, setForm] = useState<IntegrationsConfig>(integrations);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(integrations);
  }, [integrations]);

  const handleSave = async () => {
    setSaving(true);
    await updateIntegrations(form);
    setSaving(false);
    onNotify('Saved Google Analytics, Tag Manager & Site Chrome settings.');
  };

  const addCustomMeta = () => {
    if (form.customHeadMeta.length >= 10) return;
    setForm({
      ...form,
      customHeadMeta: [...form.customHeadMeta, { name: '', content: '' }],
    });
  };

  const updateMetaRow = (index: number, field: 'name' | 'content', value: string) => {
    const next = form.customHeadMeta.map((row, i) =>
      i === index ? { ...row, [field]: value } : row
    );
    setForm({ ...form, customHeadMeta: next });
  };

  const removeMetaRow = (index: number) => {
    setForm({
      ...form,
      customHeadMeta: form.customHeadMeta.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124] flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#1A73E8]" />
            Google Tags, Analytics &amp; Site Chrome
          </h1>
          <p className="text-[13.5px] text-[#5F6368] mt-1">
            Connect GA4, Google Tag Manager, Google Ads, Microsoft Clarity, announcement bars, and
            live navigation CTAs without touching code.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="inline-flex items-center gap-1.5 h-9 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>

      {/* 1. Google Marketing Platform & Measurement Tags */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-[15.5px] font-semibold text-[#202124] flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[#1A73E8]" />
            Google Marketing &amp; Telemetry IDs
          </h2>
          <p className="text-[12.5px] text-[#5F6368] mt-0.5">
            Scripts inject automatically across public pages only when valid measurement IDs are
            provided. Admin routes remain excluded.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
              Google Analytics 4 (GA4) Measurement ID
            </label>
            <input
              type="text"
              value={form.ga4MeasurementId}
              onChange={(e) => setForm({ ...form, ga4MeasurementId: e.target.value.trim() })}
              placeholder="G-XXXXXXXXXX"
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] font-mono text-[13px] focus:border-[#1A73E8] focus:outline-none"
            />
            {form.ga4MeasurementId && !/^G-[A-Z0-9]+$/i.test(form.ga4MeasurementId) && (
              <p className="text-[11.5px] text-[#B06000] mt-1">
                Expected format starts with G- (e.g. G-12345ABCDE).
              </p>
            )}
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
              Google Tag Manager (GTM) Container ID
            </label>
            <input
              type="text"
              value={form.gtmContainerId}
              onChange={(e) => setForm({ ...form, gtmContainerId: e.target.value.trim() })}
              placeholder="GTM-XXXXXXX"
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] font-mono text-[13px] focus:border-[#1A73E8] focus:outline-none"
            />
            {form.gtmContainerId && !/^GTM-[A-Z0-9]+$/i.test(form.gtmContainerId) && (
              <p className="text-[11.5px] text-[#B06000] mt-1">
                Expected format starts with GTM- (e.g. GTM-5K9XYZ).
              </p>
            )}
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
              Google Ads Conversion ID
            </label>
            <input
              type="text"
              value={form.googleAdsConversionId}
              onChange={(e) => setForm({ ...form, googleAdsConversionId: e.target.value.trim() })}
              placeholder="AW-XXXXXXXXXX"
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] font-mono text-[13px] focus:border-[#1A73E8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
              Microsoft Clarity Project ID
            </label>
            <input
              type="text"
              value={form.clarityProjectId}
              onChange={(e) => setForm({ ...form, clarityProjectId: e.target.value.trim() })}
              placeholder="abc123def4"
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] font-mono text-[13px] focus:border-[#1A73E8] focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-center justify-between pt-3 border-t border-[#E8EAED] cursor-pointer">
          <div>
            <div className="text-[13.5px] font-medium text-[#202124]">
              Built-in First-Party Firestore Analytics
            </div>
            <div className="text-[12px] text-[#5F6368]">
              Records session-deduplicated pageviews, CTA clicks, and audit submissions for the
              Analytics dashboard.
            </div>
          </div>
          <input
            type="checkbox"
            checked={form.enableFirstPartyAnalytics}
            onChange={(e) => setForm({ ...form, enableFirstPartyAnalytics: e.target.checked })}
            className="w-4 h-4 accent-[#1A73E8]"
          />
        </label>
      </div>

      {/* 2. Top Announcement Bar & Maintenance Banner */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[15.5px] font-semibold text-[#202124] flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#1A73E8]" />
              Announcement Bar &amp; System Notice
            </h2>
            <p className="text-[12.5px] text-[#5F6368] mt-0.5">
              Promote live offers, webinar registrations, or scheduled notices above the global navbar.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#202124] cursor-pointer">
            <input
              type="checkbox"
              checked={form.announcementEnabled}
              onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#1A73E8]"
            />
            Show announcement bar
          </label>
        </div>

        {form.announcementEnabled && (
          <div className="rounded-lg bg-[#1A73E8] text-white px-4 py-2 text-[12.5px] flex flex-wrap items-center justify-center gap-2">
            <span>{form.announcementText || 'Announcement preview text'}</span>
            {form.announcementCtaLabel && (
              <span className="font-semibold underline underline-offset-2">
                {form.announcementCtaLabel} →
              </span>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6">
            <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
              Announcement message
            </label>
            <input
              type="text"
              value={form.announcementText}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              maxLength={180}
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
              CTA label
            </label>
            <input
              type="text"
              value={form.announcementCtaLabel}
              onChange={(e) => setForm({ ...form, announcementCtaLabel: e.target.value })}
              placeholder="Request Audit"
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
              CTA route
            </label>
            <input
              type="text"
              value={form.announcementCtaPath}
              onChange={(e) => setForm({ ...form, announcementCtaPath: e.target.value })}
              placeholder="/contact"
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] font-mono text-[13px] focus:border-[#1A73E8] focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E8EAED] space-y-3">
          <label className="flex items-center justify-between cursor-pointer">
            <div className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#202124]">
              <Bell className="w-4 h-4 text-[#B06000]" />
              Show status / maintenance notice banner
            </div>
            <input
              type="checkbox"
              checked={form.maintenanceNoticeEnabled}
              onChange={(e) => setForm({ ...form, maintenanceNoticeEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#1A73E8]"
            />
          </label>
          <input
            type="text"
            value={form.maintenanceNoticeText}
            onChange={(e) => setForm({ ...form, maintenanceNoticeText: e.target.value })}
            placeholder="e.g. Holiday schedule: responses within 24h via WhatsApp +880 19 560 029 896"
            className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
          />
        </div>
      </div>

      {/* 3. Navigation CTA & Footer Chrome */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
        <h2 className="text-[15.5px] font-semibold text-[#202124]">
          Header Button &amp; Footer Newsletter Copy
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
              Header primary CTA label
            </label>
            <input
              type="text"
              value={form.headerCtaLabel}
              onChange={(e) => setForm({ ...form, headerCtaLabel: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[13.5px]"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
              Header primary CTA destination
            </label>
            <input
              type="text"
              value={form.headerCtaPath}
              onChange={(e) => setForm({ ...form, headerCtaPath: e.target.value })}
              placeholder="/contact"
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] font-mono text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-medium text-[#3C4043] mb-1.5">
              Footer briefing heading
            </label>
            <input
              type="text"
              value={form.footerNewsletterHeading}
              onChange={(e) => setForm({ ...form, footerNewsletterHeading: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] text-[13.5px]"
            />
          </div>
        </div>
      </div>

      {/* 4. Safe Custom Head Meta Tags */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[15.5px] font-semibold text-[#202124]">Custom Head Meta Tags</h2>
            <p className="text-[12.5px] text-[#5F6368] mt-0.5">
              Add domain verification, Facebook domain verification, or custom meta name/content
              attributes safely (max 10 tags).
            </p>
          </div>
          <button
            type="button"
            disabled={form.customHeadMeta.length >= 10}
            onClick={addCustomMeta}
            className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-[#DADCE0] bg-white text-[12.5px] font-medium text-[#1A73E8] hover:bg-[#F8F9FA] disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add meta tag
          </button>
        </div>

        {form.customHeadMeta.length === 0 ? (
          <p className="text-[13px] text-[#70757A]">
            No custom meta tags added. Click “Add meta tag” for additional platform verifications.
          </p>
        ) : (
          <div className="space-y-2.5">
            {form.customHeadMeta.map((row, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) => updateMetaRow(idx, 'name', e.target.value)}
                  placeholder="facebook-domain-verification"
                  className="sm:col-span-4 h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[12.5px]"
                />
                <input
                  type="text"
                  value={row.content}
                  onChange={(e) => updateMetaRow(idx, 'content', e.target.value)}
                  placeholder="verification-token-value"
                  className="sm:col-span-7 h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[12.5px]"
                />
                <button
                  type="button"
                  onClick={() => removeMetaRow(idx)}
                  className="sm:col-span-1 h-9 inline-flex items-center justify-center rounded-lg text-[#5F6368] hover:text-[#D93025] hover:bg-[#FCE8E6] cursor-pointer"
                  aria-label="Remove meta row"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

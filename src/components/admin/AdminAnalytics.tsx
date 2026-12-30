import { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Download,
  Globe,
  Laptop,
  MousePointerClick,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { useCms } from '../../lib/cmsStore';

interface AdminAnalyticsProps {
  onOpenIntegrations: () => void;
  onNotify: (message: string) => void;
}

export function AdminAnalytics({ onOpenIntegrations, onNotify }: AdminAnalyticsProps) {
  const {
    pageEvents,
    leads,
    posts,
    services,
    notFoundLogs,
    integrations,
    clearPageEvents,
  } = useCms();

  const [confirmClear, setConfirmClear] = useState(false);

  const metrics = useMemo(() => {
    const pageviews = pageEvents.filter((e) => e.eventType === 'pageview');
    const ctaClicks = pageEvents.filter((e) => e.eventType === 'cta_click');
    const auditSubmits = pageEvents.filter((e) => e.eventType === 'audit_submit');
    const totalConversions = ctaClicks.length + auditSubmits.length;
    const convRate =
      pageviews.length > 0 ? Math.round((totalConversions / pageviews.length) * 1000) / 10 : 0;

    // Top routes
    const routeCounts = new Map<string, number>();
    pageviews.forEach((ev) => {
      routeCounts.set(ev.path || '/', (routeCounts.get(ev.path || '/') ?? 0) + 1);
    });
    const topRoutes = Array.from(routeCounts.entries())
      .map(([path, views]) => ({
        path,
        views,
        share: pageviews.length > 0 ? Math.round((views / pageviews.length) * 100) : 0,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8);

    // Last 14 days daily trend
    const today = new Date();
    const dailyMap = new Map<string, { views: number; actions: number }>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, { views: 0, actions: 0 });
    }
    pageEvents.forEach((ev) => {
      const dayKey = ev.createdAt.slice(0, 10);
      const bucket = dailyMap.get(dayKey);
      if (bucket) {
        if (ev.eventType === 'pageview') bucket.views += 1;
        else bucket.actions += 1;
      }
    });
    const dailySeries = Array.from(dailyMap.entries()).map(([date, data]) => ({
      date,
      label: date.slice(5),
      ...data,
    }));
    const maxDailyViews = Math.max(1, ...dailySeries.map((d) => d.views));

    // Device distribution
    const deviceCounts = { desktop: 0, mobile: 0, tablet: 0 };
    pageviews.forEach((ev) => {
      deviceCounts[ev.device] = (deviceCounts[ev.device] ?? 0) + 1;
    });

    // Referrers
    const refMap = new Map<string, number>();
    pageviews.forEach((ev) => {
      const ref = ev.referrer || 'direct';
      refMap.set(ref, (refMap.get(ref) ?? 0) + 1);
    });
    const topReferrers = Array.from(refMap.entries())
      .map(([referrer, count]) => ({ referrer, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    // Lead budget distribution
    const budgetMap = new Map<string, number>();
    leads.forEach((l) => {
      const b = l.budget || 'Unspecified';
      budgetMap.set(b, (budgetMap.get(b) ?? 0) + 1);
    });
    const budgetBreakdown = Array.from(budgetMap.entries()).sort((a, b) => b[1] - a[1]);

    return {
      pageviewsCount: pageviews.length,
      ctaClicksCount: ctaClicks.length,
      auditSubmitsCount: auditSubmits.length,
      totalConversions,
      convRate,
      topRoutes,
      topLanding: topRoutes[0]?.path || '/',
      dailySeries,
      maxDailyViews,
      deviceCounts,
      topReferrers,
      budgetBreakdown,
    };
  }, [pageEvents, leads]);

  const exportCsv = () => {
    const headers = ['ID', 'Path', 'EventType', 'Device', 'Referrer', 'Timestamp'];
    const escapeCell = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = pageEvents.map((ev) =>
      [ev.id, ev.path, ev.eventType, ev.device, ev.referrer, ev.createdAt].map(escapeCell).join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `igdma-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded first-party analytics CSV.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124] flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#1A73E8]" />
            Search &amp; Traffic Analytics
          </h1>
          <p className="text-[13.5px] text-[#5F6368] mt-1">
            First-party Firestore telemetry (session-deduplicated pageviews, CTA funnel, device
            split, and CRM attribution).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenIntegrations}
            className="h-9 px-3.5 rounded-full border border-[#DADCE0] bg-white text-[13px] font-medium text-[#3C4043] hover:bg-[#F8F9FA] cursor-pointer whitespace-nowrap"
          >
            {integrations.ga4MeasurementId
              ? `GA4: ${integrations.ga4MeasurementId}`
              : 'Connect GA4 / GTM'}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={pageEvents.length === 0}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          {pageEvents.length > 0 &&
            (confirmClear ? (
              <button
                type="button"
                onClick={() => {
                  void clearPageEvents();
                  setConfirmClear(false);
                  onNotify('Cleared recorded telemetry events.');
                }}
                className="h-9 px-3.5 rounded-full bg-[#D93025] text-white text-[13px] font-medium cursor-pointer"
              >
                Confirm clear ({pageEvents.length})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[#DADCE0] bg-white text-[13px] font-medium text-[#5F6368] hover:text-[#D93025] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset log
              </button>
            ))}
        </div>
      </div>

      {/* Telemetry Notice if disabled */}
      {!integrations.enableFirstPartyAnalytics && (
        <div className="rounded-xl border border-[#F9AB00]/40 bg-[#FEF7E0] px-4 py-3 flex items-center justify-between gap-4 text-[13px] text-[#7A4F01]">
          <span>
            First-party Firestore analytics capture is currently paused in Integrations &amp; Site
            Chrome.
          </span>
          <button
            type="button"
            onClick={onOpenIntegrations}
            className="font-semibold underline cursor-pointer shrink-0"
          >
            Enable capture
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Recorded pageviews',
            value: metrics.pageviewsCount,
            note: `Across ${posts.length} posts & ${services.length} services`,
            accent: '#1A73E8',
          },
          {
            label: 'CTA & audit conversions',
            value: metrics.totalConversions,
            note: `${metrics.auditSubmitsCount} forms · ${metrics.ctaClicksCount} CTA clicks`,
            accent: '#1E8E3E',
          },
          {
            label: 'Action conversion rate',
            value: `${metrics.convRate}%`,
            note: 'Conversions / recorded pageviews',
            accent: '#8430CE',
          },
          {
            label: '404 paths caught',
            value: notFoundLogs.length,
            note: `Top path: ${metrics.topLanding}`,
            accent: '#F9AB00',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
            <div className="h-1 w-full" style={{ backgroundColor: kpi.accent }} />
            <div className="p-4">
              <div className="text-[12px] font-medium text-[#5F6368]">{kpi.label}</div>
              <div className="mt-1.5 font-display text-[28px] font-semibold text-[#202124] tabular-nums leading-none">
                {kpi.value}
              </div>
              <div className="mt-1.5 text-[11.5px] text-[#70757A] truncate">{kpi.note}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 14-Day Traffic Chart & Device Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#202124]">
                14-day pageview &amp; conversion trend
              </h2>
              <p className="text-[12px] text-[#5F6368]">
                Live sessions recorded in Firestore pageEvents collection
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-[#5F6368]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#1A73E8]" /> Views
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#1E8E3E]" /> Actions
              </span>
            </div>
          </div>

          {pageEvents.length === 0 ? (
            <div className="h-44 rounded-lg bg-[#F8F9FA] border border-dashed border-[#DADCE0] flex flex-col items-center justify-center text-center px-6">
              <Activity className="w-6 h-6 text-[#80868B] mb-2" />
              <div className="text-[13.5px] font-medium text-[#202124]">
                No visitor events captured yet
              </div>
              <p className="text-[12px] text-[#5F6368] mt-1 max-w-md">
                As visitors browse public routes or click header/audit CTAs, real session-deduplicated
                traffic appears here automatically.
              </p>
            </div>
          ) : (
            <div className="h-48 pt-4 flex items-end gap-1.5 sm:gap-2">
              {metrics.dailySeries.map((day) => {
                const heightPct = Math.max(
                  day.views > 0 ? 10 : 3,
                  Math.round((day.views / metrics.maxDailyViews) * 100)
                );
                return (
                  <div
                    key={day.date}
                    className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
                    title={`${day.date}: ${day.views} views, ${day.actions} conversions`}
                  >
                    <div className="w-full flex-1 flex flex-col justify-end items-center gap-0.5">
                      {day.actions > 0 && (
                        <div
                          className="w-full max-w-[26px] rounded-t-sm bg-[#1E8E3E]"
                          style={{ height: `${Math.min(28, day.actions * 8)}%` }}
                        />
                      )}
                      <div
                        className={`w-full max-w-[26px] rounded-t-sm transition-colors ${
                          day.views > 0
                            ? 'bg-[#1A73E8] group-hover:bg-[#174EA6]'
                            : 'bg-[#F1F3F4]'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10.5px] font-mono text-[#70757A] tabular-nums">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
          <h2 className="text-[15px] font-semibold text-[#202124]">Device &amp; referrer mix</h2>

          <div className="space-y-3">
            {(
              [
                { key: 'desktop', label: 'Desktop', icon: Laptop, color: '#1A73E8' },
                { key: 'mobile', label: 'Mobile', icon: Smartphone, color: '#1E8E3E' },
                { key: 'tablet', label: 'Tablet', icon: Tablet, color: '#8430CE' },
              ] as const
            ).map((d) => {
              const Icon = d.icon;
              const count = metrics.deviceCounts[d.key];
              const pct =
                metrics.pageviewsCount > 0
                  ? Math.round((count / metrics.pageviewsCount) * 100)
                  : 0;
              return (
                <div key={d.key} className="space-y-1">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="inline-flex items-center gap-2 text-[#3C4043]">
                      <Icon className="w-4 h-4 text-[#5F6368]" />
                      {d.label}
                    </span>
                    <span className="font-mono text-[12px] text-[#202124] tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F1F3F4] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: d.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#E8EAED]">
            <div className="text-[12.5px] font-semibold text-[#202124] mb-2 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#1A73E8]" />
              Top referrers
            </div>
            {metrics.topReferrers.length === 0 ? (
              <p className="text-[12px] text-[#70757A]">No referrer records yet.</p>
            ) : (
              <div className="divide-y divide-[#F1F3F4] text-[12.5px]">
                {metrics.topReferrers.map((r) => (
                  <div key={r.referrer} className="py-1.5 flex items-center justify-between">
                    <span className="text-[#3C4043] truncate">{r.referrer}</span>
                    <span className="font-mono text-[#202124] tabular-nums">{r.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Routes + CRM Lead Funnel Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E8EAED] flex items-center justify-between">
            <h2 className="text-[14.5px] font-semibold text-[#202124]">Top visited routes</h2>
            <span className="text-[12px] text-[#5F6368] tabular-nums">
              {metrics.topRoutes.length} routes
            </span>
          </div>
          {metrics.topRoutes.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[#5F6368]">
              Visit public pages such as `/`, `/services`, or `/insights` to populate top routes.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="bg-[#F8F9FA] border-b border-[#E8EAED] text-[#5F6368] font-medium">
                    <th className="py-2 px-4">Route path</th>
                    <th className="py-2 px-3 text-right">Views</th>
                    <th className="py-2 px-4 text-right">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED]">
                  {metrics.topRoutes.map((row) => (
                    <tr key={row.path} className="hover:bg-[#F8F9FA]">
                      <td className="py-2.5 px-4 font-mono text-[#202124]">{row.path}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.views}</td>
                      <td className="py-2.5 px-4 text-right font-mono text-[#5F6368] tabular-nums">
                        {row.share}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[14.5px] font-semibold text-[#202124] inline-flex items-center gap-1.5">
              <MousePointerClick className="w-4 h-4 text-[#1E8E3E]" />
              CRM demand by budget tier
            </h2>
            <span className="text-[12px] text-[#5F6368] tabular-nums">{leads.length} leads</span>
          </div>

          {metrics.budgetBreakdown.length === 0 ? (
            <p className="text-[13px] text-[#5F6368] py-4">
              No CRM inquiries recorded yet. Audit form submissions and manual leads will appear
              grouped by budget tier here.
            </p>
          ) : (
            <div className="space-y-3">
              {metrics.budgetBreakdown.map(([tier, count]) => {
                const pct = leads.length > 0 ? Math.round((count / leads.length) * 100) : 0;
                return (
                  <div key={tier} className="space-y-1">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="text-[#3C4043]">{tier}</span>
                      <span className="font-mono text-[12px] text-[#202124] tabular-nums">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F1F3F4] overflow-hidden">
                      <div className="h-full rounded-full bg-[#1E8E3E]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

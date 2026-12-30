import { useMemo, useState } from 'react';
import { Download, Lock, Search, Shield } from 'lucide-react';
import { useCms } from '../../lib/cmsStore';

interface AdminActivityLogProps {
  onNotify: (message: string) => void;
}

export function AdminActivityLog({ onNotify }: AdminActivityLogProps) {
  const { activityLogs } = useCms();
  const [search, setSearch] = useState('');
  const [actionGroup, setActionGroup] = useState<'all' | 'content' | 'seo' | 'admin' | 'crm'>(
    'all'
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activityLogs.filter((item) => {
      if (actionGroup === 'content') {
        if (
          !item.action.startsWith('post.') &&
          !item.action.startsWith('service.') &&
          !item.action.startsWith('caseStudy.')
        ) {
          return false;
        }
      } else if (actionGroup === 'seo') {
        if (
          !item.action.startsWith('seo.') &&
          !item.action.startsWith('redirect.') &&
          !item.action.startsWith('linkRule.')
        ) {
          return false;
        }
      } else if (actionGroup === 'admin') {
        if (
          !item.action.startsWith('admin.') &&
          !item.action.startsWith('settings.') &&
          !item.action.startsWith('backup.') &&
          !item.action.startsWith('analytics.') &&
          !item.action.startsWith('seed.')
        ) {
          return false;
        }
      } else if (actionGroup === 'crm') {
        if (!item.action.startsWith('lead.')) return false;
      }

      if (!q) return true;
      return `${item.actorEmail} ${item.action} ${item.target} ${item.details}`
        .toLowerCase()
        .includes(q);
    });
  }, [activityLogs, actionGroup, search]);

  const exportCsv = () => {
    const headers = ['Timestamp', 'ActorEmail', 'Action', 'Target', 'Details'];
    const escapeCell = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = filtered.map((l) =>
      [l.createdAt, l.actorEmail, l.action, l.target, l.details].map(escapeCell).join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `igdma-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded Google Workspace–style audit log CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124] flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#1A73E8]" />
            Admin Audit Log
          </h1>
          <p className="text-[13.5px] text-[#5F6368] mt-1">
            Tamper-resistant governance trail recording admin changes across content, CRM, SEO,
            settings, and role assignments.
          </p>
        </div>

        <button
          type="button"
          disabled={filtered.length === 0}
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Export audit CSV
        </button>
      </div>

      {/* Immutable Security Rule Note */}
      <div className="rounded-xl border border-[#DADCE0] bg-white px-4 py-3 flex items-center gap-3 text-[12.5px] text-[#5F6368]">
        <Lock className="w-4 h-4 text-[#1E8E3E] shrink-0" />
        <span>
          Protected by Firestore Security Rules: audit log records are write-once and cannot be
          modified or deleted by any client session.
        </span>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-[#DADCE0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg overflow-x-auto">
          {(
            [
              { id: 'all', label: `All events (${activityLogs.length})` },
              { id: 'content', label: 'Content' },
              { id: 'crm', label: 'CRM Leads' },
              { id: 'seo', label: 'SEO & Redirects' },
              { id: 'admin', label: 'System & Access' },
            ] as const
          ).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActionGroup(g.id)}
              className={`px-3 py-1.5 rounded-md text-[12.5px] font-medium whitespace-nowrap cursor-pointer ${
                actionGroup === g.id
                  ? 'bg-white text-[#202124] shadow-xs'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, action, or target..."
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
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-3">Actor</th>
                <th className="py-2.5 px-3">Event</th>
                <th className="py-2.5 px-3">Target</th>
                <th className="py-2.5 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAED]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#5F6368]">
                    No matching audit events recorded yet. Admin actions are logged automatically.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F8F9FA]">
                    <td className="py-2.5 px-4 font-mono text-[12px] text-[#5F6368] whitespace-nowrap tabular-nums">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-[#202124] whitespace-nowrap">
                      {log.actorEmail}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[12px] text-[#1A73E8] whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#202124]">{log.target}</td>
                    <td className="py-2.5 px-4 text-[#5F6368]">{log.details}</td>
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

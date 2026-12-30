import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCms } from '../../../lib/cmsStore';
import {
  generateRedirectExports,
  RedirectCode,
  RedirectMatchType,
} from '../../../lib/seoEngine';

interface SeoRedirectsTabProps {
  onNotify: (message: string) => void;
}

export function SeoRedirectsTab({ onNotify }: SeoRedirectsTabProps) {
  const {
    redirects,
    saveRedirect,
    deleteRedirect,
    toggleRedirect,
    notFoundLogs,
    deleteNotFoundLog,
    clearNotFoundLogs,
  } = useCms();

  const [subTab, setSubTab] = useState<'rules' | '404' | 'export'>('rules');
  const [sourcePath, setSourcePath] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [code, setCode] = useState<RedirectCode>('301');
  const [matchType, setMatchType] = useState<RedirectMatchType>('exact');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [exportFormat, setExportFormat] = useState<'htaccess' | 'nginx' | 'cloudflare' | 'vercelJson'>(
    'htaccess'
  );
  const [copied, setCopied] = useState(false);

  const exportsMap = useMemo(() => generateRedirectExports(redirects), [redirects]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourcePath.trim()) return;
    setSaving(true);
    try {
      await saveRedirect({
        sourcePath: sourcePath.trim(),
        targetUrl: code === '410' || code === '451' ? '' : targetUrl.trim() || '/',
        code,
        matchType,
        enabled: true,
        notes: notes.trim(),
      });
      setSourcePath('');
      setTargetUrl('');
      setNotes('');
      onNotify(`Saved ${code} redirect rule.`);
    } catch {
      onNotify('Could not save redirect rule.');
    } finally {
      setSaving(false);
    }
  };

  const downloadExport = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${filename}.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg text-[12.5px]">
          <button
            type="button"
            onClick={() => setSubTab('rules')}
            className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
              subTab === 'rules' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
            }`}
          >
            Redirects ({redirects.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('404')}
            className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
              subTab === '404' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
            }`}
          >
            404 Monitor ({notFoundLogs.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('export')}
            className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
              subTab === 'export' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
            }`}
          >
            Server exports
          </button>
        </div>
      </div>

      {subTab === 'rules' && (
        <>
          <form
            onSubmit={(e) => void handleAdd(e)}
            className="bg-white border border-[#DADCE0] rounded-xl p-5 space-y-3 text-[13px]"
          >
            <div className="font-semibold text-[#202124]">Add redirect rule</div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-4">
                <input
                  type="text"
                  required
                  value={sourcePath}
                  onChange={(e) => setSourcePath(e.target.value)}
                  placeholder="/old-blog-post"
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[12.5px]"
                />
              </div>
              <div className="md:col-span-4">
                <input
                  type="text"
                  value={targetUrl}
                  disabled={code === '410' || code === '451'}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder={code === '410' ? 'No target (Gone)' : '/insights/new-slug or https://…'}
                  className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] font-mono text-[12.5px] disabled:bg-[#F1F3F4]"
                />
              </div>
              <div className="md:col-span-2">
                <select
                  value={code}
                  onChange={(e) => setCode(e.target.value as RedirectCode)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#DADCE0] bg-white"
                >
                  <option value="301">301 Permanent</option>
                  <option value="302">302 Temporary</option>
                  <option value="307">307 Temp (Strict)</option>
                  <option value="410">410 Gone</option>
                  <option value="451">451 Unavailable</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <select
                  value={matchType}
                  onChange={(e) => setMatchType(e.target.value as RedirectMatchType)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#DADCE0] bg-white"
                >
                  <option value="exact">Exact match</option>
                  <option value="prefix">Starts with</option>
                  <option value="regex">Regex</option>
                </select>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional note (e.g. migration from old domain)"
                className="flex-1 min-w-[200px] h-9 px-3 rounded-lg border border-[#DADCE0]"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add rule
              </button>
            </div>
          </form>

          <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[#5F6368] font-medium">
                    <th className="py-2.5 px-4">Source</th>
                    <th className="py-2.5 px-3">Destination</th>
                    <th className="py-2.5 px-3 w-20">Code</th>
                    <th className="py-2.5 px-3 w-24">Match</th>
                    <th className="py-2.5 px-3 w-24">Status</th>
                    <th className="py-2.5 px-4 text-right w-28">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED]">
                  {redirects.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F8F9FA]">
                      <td className="py-3 px-4 font-mono text-[12px] text-[#202124]">
                        {r.sourcePath}
                        {r.notes && (
                          <div className="font-sans text-[11.5px] text-[#70757A] mt-0.5">
                            {r.notes}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono text-[12px] text-[#1A73E8]">
                        {r.code === '410' || r.code === '451' ? '—' : r.targetUrl}
                      </td>
                      <td className="py-3 px-3 font-mono text-[12px] font-semibold">{r.code}</td>
                      <td className="py-3 px-3 text-[#5F6368] capitalize">{r.matchType}</td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => void toggleRedirect(r.id)}
                          className={`text-[12.5px] font-medium cursor-pointer ${
                            r.enabled ? 'text-[#1E8E3E]' : 'text-[#70757A]'
                          }`}
                        >
                          {r.enabled ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            void deleteRedirect(r.id)
                              .then(() => onNotify('Redirect deleted.'))
                              .catch(() => onNotify('Could not delete redirect.'));
                          }}
                          className="text-[#D93025] hover:opacity-80 cursor-pointer"
                          aria-label={`Delete ${r.sourcePath}`}
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {redirects.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-[#5F6368]">
                        No redirects configured yet. Add a 301/302/410 rule above.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {subTab === '404' && (
        <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E8EAED] flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-semibold text-[#202124]">Live 404 monitor</h3>
              <p className="text-[12px] text-[#5F6368]">
                Unknown paths captured automatically from visitors. Convert any miss into a 301.
              </p>
            </div>
            {notFoundLogs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  void clearNotFoundLogs()
                    .then(() => onNotify('Cleared all 404 logs.'))
                    .catch(() => onNotify('Could not clear logs.'));
                }}
                className="text-[12.5px] font-medium text-[#D93025] hover:underline cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>
          <div className="divide-y divide-[#E8EAED]">
            {notFoundLogs.map((log) => (
              <div
                key={log.id}
                className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px]"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[#202124] truncate">{log.path}</div>
                  <div className="text-[11.5px] text-[#70757A] mt-0.5">
                    Seen {new Date(log.lastSeen).toLocaleString()}
                    {log.referrer ? ` · ref: ${log.referrer}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSourcePath(log.path);
                      setTargetUrl('/');
                      setCode('301');
                      setSubTab('rules');
                      void deleteNotFoundLog(log.id);
                    }}
                    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                  >
                    Create 301
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteNotFoundLog(log.id)}
                    className="text-[#5F6368] hover:text-[#D93025] cursor-pointer"
                    aria-label="Dismiss log"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {notFoundLogs.length === 0 && (
              <div className="py-10 text-center text-[13px] text-[#5F6368]">
                Zero broken paths captured so far.
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'export' && (
        <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E8EAED] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg text-[12.5px]">
              {(
                [
                  { id: 'htaccess', label: 'Apache .htaccess' },
                  { id: 'nginx', label: 'Nginx' },
                  { id: 'cloudflare', label: 'Cloudflare _redirects' },
                  { id: 'vercelJson', label: 'vercel.json' },
                ] as const
              ).map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setExportFormat(fmt.id)}
                  className={`px-3 py-1 rounded-md font-medium cursor-pointer whitespace-nowrap ${
                    exportFormat === fmt.id ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(exportsMap[exportFormat]).catch(() => undefined);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1600);
                }}
                className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-[#DADCE0] text-[12.5px] font-medium text-[#3C4043] hover:bg-[#F8F9FA] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const fileNames = {
                    htaccess: '.htaccess',
                    nginx: 'nginx-redirects.conf',
                    cloudflare: '_redirects',
                    vercelJson: 'vercel.json',
                  };
                  downloadExport(fileNames[exportFormat], exportsMap[exportFormat]);
                }}
                className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#1A73E8] text-white text-[12.5px] font-medium hover:bg-[#1765CC] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
          <pre className="p-4 text-[12px] font-mono text-[#3C4043] bg-[#F8F9FA] overflow-x-auto max-h-80 leading-relaxed">
            {exportsMap[exportFormat]}
          </pre>
        </div>
      )}
    </div>
  );
}

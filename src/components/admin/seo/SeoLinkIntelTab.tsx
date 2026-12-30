import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  GitBranch,
  Link2,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCms } from '../../../lib/cmsStore';
import {
  buildLinkGraph,
  detectCannibalization,
  detectContentDecay,
} from '../../../lib/seoEngine';

interface SeoLinkIntelTabProps {
  onOpenPostEditor: (postId: string) => void;
  onOpenServiceEditor: (serviceId: string) => void;
  onNotify: (message: string) => void;
}

export function SeoLinkIntelTab({
  onOpenPostEditor,
  onOpenServiceEditor,
  onNotify,
}: SeoLinkIntelTabProps) {
  const {
    posts,
    services,
    settings,
    seoConfig,
    linkRules,
    saveLinkRule,
    deleteLinkRule,
    toggleLinkRule,
  } = useCms();

  const [keyword, setKeyword] = useState('');
  const [targetPath, setTargetPath] = useState('/services/technical-enterprise-seo');
  const [titleAttr, setTitleAttr] = useState('');
  const [maxPerPage, setMaxPerPage] = useState(2);
  const [saving, setSaving] = useState(false);

  const cannibalization = useMemo(
    () => detectCannibalization(posts, services),
    [posts, services]
  );

  const linkGraph = useMemo(
    () => buildLinkGraph(posts, services, linkRules),
    [posts, services, linkRules]
  );

  const orphanNodes = useMemo(() => linkGraph.filter((n) => n.isOrphan), [linkGraph]);

  const decayQueue = useMemo(
    () => detectContentDecay(posts, seoConfig, settings),
    [posts, seoConfig, settings]
  );

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim() || !targetPath.trim()) return;
    setSaving(true);
    try {
      await saveLinkRule({
        keyword: keyword.trim(),
        targetPath: targetPath.trim(),
        titleAttr: titleAttr.trim(),
        maxPerPage,
        nofollow: false,
        openInNewTab: false,
        enabled: true,
      });
      setKeyword('');
      setTitleAttr('');
      onNotify('Auto internal link rule added.');
    } catch {
      onNotify('Could not save link rule.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intelligence KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Orphan pages', value: orphanNodes.length, note: '0 inbound links detected' },
          {
            label: 'Keyword conflicts',
            value: cannibalization.length,
            note: 'Cannibalization risks',
          },
          { label: 'Refresh queue', value: decayQueue.length, note: 'Posts needing updates' },
          {
            label: 'Auto-link rules',
            value: linkRules.filter((r) => r.enabled).length,
            note: `${linkRules.length} total configured`,
          },
        ].map((card) => (
          <div key={card.label} className="bg-white border border-[#DADCE0] rounded-xl p-4">
            <div className="text-[12.5px] font-medium text-[#5F6368]">{card.label}</div>
            <div className="mt-1.5 font-display text-[26px] font-semibold text-[#202124] tabular-nums leading-none">
              {card.value}
            </div>
            <div className="mt-1.5 text-[12px] text-[#70757A]">{card.note}</div>
          </div>
        ))}
      </div>

      {/* Auto Internal Link Rules CRUD */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E8EAED]">
          <h3 className="text-[14.5px] font-semibold text-[#202124] inline-flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#1A73E8]" />
            Auto internal linking rules
          </h3>
          <p className="text-[12px] text-[#5F6368] mt-0.5">
            Automatically maps anchor keywords to target pillar pages and services (missing in basic SEO plugins).
          </p>
        </div>
        <form
          onSubmit={(e) => void handleAddRule(e)}
          className="p-4 border-b border-[#E8EAED] bg-[#F8F9FA] grid grid-cols-1 md:grid-cols-12 gap-2.5 text-[13px]"
        >
          <input
            type="text"
            required
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Anchor keyword (e.g. technical SEO)"
            className="md:col-span-3 h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
          />
          <select
            value={targetPath}
            onChange={(e) => setTargetPath(e.target.value)}
            className="md:col-span-4 h-9 px-2.5 rounded-lg border border-[#DADCE0] bg-white"
          >
            {services.map((s) => (
              <option key={s.id} value={`/services/${s.id}`}>
                Service: {s.title}
              </option>
            ))}
            {posts.map((p) => (
              <option key={p.id} value={`/insights/${p.id}`}>
                Post: {p.title.slice(0, 48)}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={titleAttr}
            onChange={(e) => setTitleAttr(e.target.value)}
            placeholder="Link title (optional)"
            className="md:col-span-2 h-9 px-3 rounded-lg border border-[#DADCE0] bg-white"
          />
          <input
            type="number"
            min={1}
            max={10}
            value={maxPerPage}
            onChange={(e) => setMaxPerPage(Number(e.target.value) || 2)}
            aria-label="Max links per page"
            className="md:col-span-1 h-9 px-2.5 rounded-lg border border-[#DADCE0] bg-white font-mono"
          />
          <button
            type="submit"
            disabled={saving}
            className="md:col-span-2 inline-flex items-center justify-center gap-1 h-9 px-3 rounded-lg bg-[#1A73E8] text-white font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add rule
          </button>
        </form>
        <div className="divide-y divide-[#E8EAED]">
          {linkRules.map((rule) => (
            <div
              key={rule.id}
              className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px]"
            >
              <div>
                <span className="font-semibold text-[#202124]">“{rule.keyword}”</span>
                <span className="text-[#5F6368] mx-2">→</span>
                <span className="font-mono text-[12px] text-[#1A73E8]">{rule.targetPath}</span>
                <span className="text-[11.5px] text-[#70757A] ml-2">
                  max {rule.maxPerPage}/page
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => void toggleLinkRule(rule.id)}
                  className={`text-[12.5px] font-medium cursor-pointer ${
                    rule.enabled ? 'text-[#1E8E3E]' : 'text-[#70757A]'
                  }`}
                >
                  {rule.enabled ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void deleteLinkRule(rule.id)
                      .then(() => onNotify('Link rule deleted.'))
                      .catch(() => onNotify('Could not delete rule.'));
                  }}
                  className="text-[#D93025] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {linkRules.length === 0 && (
            <div className="py-8 text-center text-[13px] text-[#5F6368]">
              No auto-linking rules yet. Add your primary keyword-to-service mappings above.
            </div>
          )}
        </div>
      </div>

      {/* Keyword Cannibalization Detector */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E8EAED]">
          <h3 className="text-[14.5px] font-semibold text-[#202124] inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#D97706]" />
            Keyword cannibalization detector
          </h3>
          <p className="text-[12px] text-[#5F6368] mt-0.5">
            Flags multiple posts or services competing for the exact same focus keyword.
          </p>
        </div>
        <div className="divide-y divide-[#E8EAED]">
          {cannibalization.map((issue) => (
            <div key={issue.keyword} className="px-5 py-3.5 space-y-2 text-[13px]">
              <div className="font-semibold text-[#202124]">
                Competing keyword: “{issue.keyword}” ({issue.items.length} pages)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {issue.items.map((item) => (
                  <button
                    key={`${item.type}-${item.id}`}
                    type="button"
                    onClick={() =>
                      item.type === 'post'
                        ? onOpenPostEditor(item.id)
                        : onOpenServiceEditor(item.id)
                    }
                    className="text-left px-3 py-2 rounded-lg border border-[#E8EAED] hover:border-[#1A73E8] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[#202124] truncate">{item.title}</div>
                      <div className="text-[11.5px] text-[#5F6368]">
                        {item.type} · {item.role} keyword
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ))}
          {cannibalization.length === 0 && (
            <div className="py-8 text-center text-[13px] text-[#1E8E3E]">
              No keyword cannibalization conflicts detected across your pages.
            </div>
          )}
        </div>
      </div>

      {/* Orphan Pages & Link Graph + Content Decay */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E8EAED]">
            <h3 className="text-[14px] font-semibold text-[#202124] inline-flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-[#1A73E8]" />
              Internal link graph ({linkGraph.length} pages)
            </h3>
          </div>
          <div className="divide-y divide-[#E8EAED] max-h-96 overflow-y-auto">
            {linkGraph.map((node) => (
              <div
                key={`${node.type}-${node.id}`}
                className="px-5 py-2.5 flex items-center justify-between gap-3 text-[12.5px]"
              >
                <button
                  type="button"
                  onClick={() =>
                    node.type === 'post'
                      ? onOpenPostEditor(node.id)
                      : onOpenServiceEditor(node.id)
                  }
                  className="text-left min-w-0 hover:text-[#1A73E8] cursor-pointer"
                >
                  <div className="font-medium text-[#202124] truncate">{node.title}</div>
                  <div className="text-[11px] font-mono text-[#70757A]">{node.path}</div>
                </button>
                <div className="flex items-center gap-3 shrink-0 font-mono text-[11.5px] tabular-nums">
                  <span className={node.isOrphan ? 'text-[#D93025] font-semibold' : 'text-[#5F6368]'}>
                    In: {node.inboundCount}
                  </span>
                  <span className="text-[#5F6368]">Out: {node.outboundCount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E8EAED]">
            <h3 className="text-[14px] font-semibold text-[#202124] inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D97706]" />
              Content decay &amp; refresh queue
            </h3>
          </div>
          <div className="divide-y divide-[#E8EAED] max-h-96 overflow-y-auto">
            {decayQueue.map((item) => (
              <div key={item.id} className="px-5 py-3 space-y-1 text-[12.5px]">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenPostEditor(item.id)}
                    className="font-medium text-[#202124] hover:text-[#1A73E8] text-left cursor-pointer"
                  >
                    {item.title}
                  </button>
                  <span
                    className={`font-semibold shrink-0 ${
                      item.priority === 'High'
                        ? 'text-[#D93025]'
                        : item.priority === 'Medium'
                          ? 'text-[#B06000]'
                          : 'text-[#5F6368]'
                    }`}
                  >
                    {item.priority}
                  </span>
                </div>
                <div className="text-[11.5px] text-[#5F6368]">{item.reasons.join(' · ')}</div>
              </div>
            ))}
            {decayQueue.length === 0 && (
              <div className="py-8 text-center text-[13px] text-[#1E8E3E]">
                All published content is fresh and well-optimized.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

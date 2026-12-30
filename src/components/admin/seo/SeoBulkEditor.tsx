import { useMemo, useState } from 'react';
import { Save, Search } from 'lucide-react';
import { useCms } from '../../../lib/cmsStore';
import {
  analyzePostSeo,
  analyzeServiceSeo,
  EntitySeo,
  mergeEntitySeo,
  SCHEMA_TYPES,
  SchemaType,
} from '../../../lib/seoEngine';

interface SeoBulkEditorProps {
  onNotify: (message: string) => void;
}

export function SeoBulkEditor({ onNotify }: SeoBulkEditorProps) {
  const { posts, services, settings, seoConfig, bulkUpdatePostSeo, bulkUpdateServiceSeo } =
    useCms();
  const [scope, setScope] = useState<'posts' | 'services'>('posts');
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState<Record<string, EntitySeo>>({});
  const [saving, setSaving] = useState(false);

  const getDraft = (id: string, current: EntitySeo | undefined, def: SchemaType): EntitySeo =>
    drafts[id] || mergeEntitySeo(current, def);

  const setField = (id: string, base: EntitySeo, patch: Partial<EntitySeo>) => {
    setDrafts((prev) => ({ ...prev, [id]: { ...base, ...patch } }));
  };

  const dirtyIds = Object.keys(drafts);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter(
      (p) => !q || `${p.title} ${p.id} ${p.category}`.toLowerCase().includes(q)
    );
  }, [posts, search]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter(
      (s) => !q || `${s.title} ${s.id} ${s.categoryLabel}`.toLowerCase().includes(q)
    );
  }, [services, search]);

  const handleSaveAll = async () => {
    if (dirtyIds.length === 0) return;
    setSaving(true);
    try {
      const postUpdates = dirtyIds
        .filter((id) => posts.some((p) => p.id === id))
        .map((id) => ({ id, seo: drafts[id] }));
      const serviceUpdates = dirtyIds
        .filter((id) => services.some((s) => s.id === id))
        .map((id) => ({ id, seo: drafts[id] }));
      if (postUpdates.length > 0) await bulkUpdatePostSeo(postUpdates);
      if (serviceUpdates.length > 0) await bulkUpdateServiceSeo(serviceUpdates);
      onNotify(`Saved SEO changes for ${dirtyIds.length} item(s).`);
      setDrafts({});
    } catch {
      onNotify('Failed to save bulk SEO changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg text-[12.5px]">
            <button
              type="button"
              onClick={() => setScope('posts')}
              className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                scope === 'posts' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
              }`}
            >
              Posts ({posts.length})
            </button>
            <button
              type="button"
              onClick={() => setScope('services')}
              className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                scope === 'services' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
              }`}
            >
              Services ({services.length})
            </button>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter rows…"
              className="h-9 pl-9 pr-3 rounded-lg border border-[#DADCE0] bg-white text-[13px] w-48"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={dirtyIds.length === 0 || saving}
          onClick={() => void handleSaveAll()}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-45 cursor-pointer whitespace-nowrap"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving…' : dirtyIds.length > 0 ? `Save ${dirtyIds.length} change(s)` : 'All saved'}
        </button>
      </div>

      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px] border-collapse min-w-[980px]">
            <thead>
              <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[#5F6368] font-medium">
                <th className="py-2.5 px-4 w-52">Page</th>
                <th className="py-2.5 px-2 w-16">Score</th>
                <th className="py-2.5 px-2 w-44">Focus keyword</th>
                <th className="py-2.5 px-2 w-60">SEO title</th>
                <th className="py-2.5 px-2">Meta description</th>
                <th className="py-2.5 px-2 w-36">Schema</th>
                <th className="py-2.5 px-3 w-20 text-center">Index</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAED]">
              {scope === 'posts'
                ? filteredPosts.map((post) => {
                    const current = getDraft(post.id, post.seo, 'BlogPosting');
                    const analysis = analyzePostSeo(
                      { ...post, seo: current },
                      seoConfig,
                      settings,
                      posts,
                      services
                    );
                    const dirty = Boolean(drafts[post.id]);
                    return (
                      <tr key={post.id} className={dirty ? 'bg-[#E8F0FE]/35' : 'hover:bg-[#F8F9FA]'}>
                        <td className="py-2.5 px-4 align-top">
                          <div className="font-medium text-[#202124] line-clamp-2">{post.title}</div>
                          <div className="text-[11px] font-mono text-[#70757A] truncate max-w-[190px]">
                            /insights/{post.id}
                          </div>
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <span
                            className={`font-mono font-semibold tabular-nums ${
                              analysis.overallScore >= 80
                                ? 'text-[#1E8E3E]'
                                : analysis.overallScore >= 55
                                  ? 'text-[#B06000]'
                                  : 'text-[#D93025]'
                            }`}
                          >
                            {analysis.overallScore}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <input
                            type="text"
                            value={current.focusKeywords[0] || ''}
                            onChange={(e) => {
                              const rest = current.focusKeywords.slice(1);
                              const kw = e.target.value;
                              setField(post.id, current, {
                                focusKeywords: kw.trim() ? [kw, ...rest] : rest,
                              });
                            }}
                            placeholder="Primary keyword"
                            className="w-full h-8 px-2.5 rounded border border-[#DADCE0] bg-white"
                          />
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <input
                            type="text"
                            value={current.metaTitle}
                            onChange={(e) =>
                              setField(post.id, current, { metaTitle: e.target.value })
                            }
                            placeholder={seoConfig.postTitleTemplate}
                            className="w-full h-8 px-2.5 rounded border border-[#DADCE0] bg-white"
                          />
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <input
                            type="text"
                            value={current.metaDescription}
                            onChange={(e) =>
                              setField(post.id, current, { metaDescription: e.target.value })
                            }
                            placeholder={post.excerpt.slice(0, 80)}
                            className="w-full h-8 px-2.5 rounded border border-[#DADCE0] bg-white"
                          />
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <select
                            value={current.schemaType}
                            onChange={(e) =>
                              setField(post.id, current, {
                                schemaType: e.target.value as SchemaType,
                              })
                            }
                            className="w-full h-8 px-2 rounded border border-[#DADCE0] bg-white"
                          >
                            {SCHEMA_TYPES.map((st) => (
                              <option key={st.value} value={st.value}>
                                {st.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2.5 px-3 align-top text-center">
                          <input
                            type="checkbox"
                            checked={current.robots.index}
                            onChange={(e) =>
                              setField(post.id, current, {
                                robots: { ...current.robots, index: e.target.checked },
                              })
                            }
                            aria-label={`Index ${post.title}`}
                          />
                        </td>
                      </tr>
                    );
                  })
                : filteredServices.map((service) => {
                    const current = getDraft(service.id, service.seo, 'Service');
                    const analysis = analyzeServiceSeo(
                      { ...service, seo: current },
                      seoConfig,
                      settings
                    );
                    const dirty = Boolean(drafts[service.id]);
                    return (
                      <tr
                        key={service.id}
                        className={dirty ? 'bg-[#E8F0FE]/35' : 'hover:bg-[#F8F9FA]'}
                      >
                        <td className="py-2.5 px-4 align-top">
                          <div className="font-medium text-[#202124] line-clamp-2">
                            {service.title}
                          </div>
                          <div className="text-[11px] font-mono text-[#70757A] truncate max-w-[190px]">
                            /services/{service.id}
                          </div>
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <span
                            className={`font-mono font-semibold tabular-nums ${
                              analysis.overallScore >= 80
                                ? 'text-[#1E8E3E]'
                                : analysis.overallScore >= 55
                                  ? 'text-[#B06000]'
                                  : 'text-[#D93025]'
                            }`}
                          >
                            {analysis.overallScore}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <input
                            type="text"
                            value={current.focusKeywords[0] || ''}
                            onChange={(e) => {
                              const rest = current.focusKeywords.slice(1);
                              const kw = e.target.value;
                              setField(service.id, current, {
                                focusKeywords: kw.trim() ? [kw, ...rest] : rest,
                              });
                            }}
                            placeholder="Primary keyword"
                            className="w-full h-8 px-2.5 rounded border border-[#DADCE0] bg-white"
                          />
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <input
                            type="text"
                            value={current.metaTitle}
                            onChange={(e) =>
                              setField(service.id, current, { metaTitle: e.target.value })
                            }
                            placeholder={seoConfig.serviceTitleTemplate}
                            className="w-full h-8 px-2.5 rounded border border-[#DADCE0] bg-white"
                          />
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <input
                            type="text"
                            value={current.metaDescription}
                            onChange={(e) =>
                              setField(service.id, current, { metaDescription: e.target.value })
                            }
                            placeholder={service.shortDescription.slice(0, 80)}
                            className="w-full h-8 px-2.5 rounded border border-[#DADCE0] bg-white"
                          />
                        </td>
                        <td className="py-2.5 px-2 align-top">
                          <select
                            value={current.schemaType}
                            onChange={(e) =>
                              setField(service.id, current, {
                                schemaType: e.target.value as SchemaType,
                              })
                            }
                            className="w-full h-8 px-2 rounded border border-[#DADCE0] bg-white"
                          >
                            {SCHEMA_TYPES.map((st) => (
                              <option key={st.value} value={st.value}>
                                {st.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2.5 px-3 align-top text-center">
                          <input
                            type="checkbox"
                            checked={current.robots.index}
                            onChange={(e) =>
                              setField(service.id, current, {
                                robots: { ...current.robots, index: e.target.checked },
                              })
                            }
                            aria-label={`Index ${service.title}`}
                          />
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

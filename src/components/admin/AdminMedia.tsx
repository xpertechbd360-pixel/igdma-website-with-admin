import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Grid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { MediaAsset, useCms } from '../../lib/cmsStore';

const FOLDERS = ['All', 'Branding', 'Blog', 'Services', 'Pages', 'Uploads'];

interface AdminMediaProps {
  onNotify: (message: string) => void;
}

export function AdminMedia({ onNotify }: AdminMediaProps) {
  const { media, addMedia, updateMedia, deleteMedia } = useCms();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [folderFilter, setFolderFilter] = useState('All');
  const [search, setSearch] = useState('');

  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('Uploads');
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return media.filter((asset) => {
      if (folderFilter !== 'All' && asset.category !== folderFilter) return false;
      if (q && !`${asset.label} ${asset.category} ${asset.url}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [media, folderFilter, search]);

  const validateUrl = (value: string) => {
    if (!value || (!value.startsWith('http://') && !value.startsWith('https://') && !value.startsWith('/'))) {
      return 'Enter a valid image URL (https://... or /src/assets/...).';
    }
    if (value.length > 2048) {
      return 'Image URL must be 2048 characters or fewer.';
    }
    return null;
  };

  const handleAddUrl = async (event: FormEvent) => {
    event.preventDefault();
    const cleanUrl = url.trim();
    const validationError = validateUrl(cleanUrl);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    try {
      await addMedia({ label: label.trim() || 'Custom image', url: cleanUrl, category });
      setLabel('');
      setUrl('');
      onNotify('Added image to Media Library.');
    } catch {
      setError('Could not save media URL to Firestore.');
    }
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    const validationError = validateUrl(editing.url.trim());
    if (validationError) {
      onNotify(validationError);
      return;
    }
    try {
      await updateMedia(editing.id, {
        label: editing.label,
        category: editing.category,
        url: editing.url,
      });
      setEditing(null);
      onNotify('Updated media metadata.');
    } catch {
      onNotify('Could not update media metadata.');
    }
  };

  const handleCopy = (id: string, assetUrl: string) => {
    navigator.clipboard?.writeText(assetUrl).catch(() => undefined);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#202124]">
            Media library
          </h1>
          <p className="text-[13px] text-[#5F6368] mt-0.5">
            {media.length} synced assets across blog posts, services, and brand pages.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[12.5px] font-medium cursor-pointer ${
              viewMode === 'grid' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[12.5px] font-medium cursor-pointer ${
              viewMode === 'list' ? 'bg-white text-[#202124] shadow-sm' : 'text-[#5F6368]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            List
          </button>
        </div>
      </div>

      {/* Add Image URL Form */}
      <form
        onSubmit={(e) => void handleAddUrl(e)}
        className="bg-white border border-[#DADCE0] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-3">
          <label className="block text-[12px] font-medium text-[#5F6368] mb-1">Label</label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Campaign banner"
            className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
          />
        </div>
        <div className="md:col-span-5">
          <label className="block text-[12px] font-medium text-[#5F6368] mb-1">
            Image URL (https:// or /src/assets/)
          </label>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="w-full h-9 px-3 rounded-lg border border-[#DADCE0] text-[13px]"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-[12px] font-medium text-[#5F6368] mb-1">Folder</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full h-9 px-2.5 rounded-lg border border-[#DADCE0] bg-white text-[13px]"
          >
            {FOLDERS.filter((f) => f !== 'All').map((folder) => (
              <option key={folder} value={folder}>
                {folder}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1 h-9 px-4 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add URL
          </button>
        </div>
        {error && <p className="md:col-span-12 text-[12.5px] text-[#D93025]">{error}</p>}
      </form>

      {/* Folder Tabs & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg text-[12.5px] overflow-x-auto no-scrollbar max-w-full">
          {FOLDERS.map((folder) => (
            <button
              key={folder}
              type="button"
              onClick={() => setFolderFilter(folder)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                folderFilter === folder
                  ? 'bg-white text-[#202124] shadow-sm'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {folder}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media…"
            className="h-9 pl-9 pr-3 rounded-lg border border-[#DADCE0] bg-white text-[13px] w-52"
          />
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((asset) => (
            <div
              key={asset.id}
              className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setPreviewAsset(asset)}
                  className="w-full aspect-[16/10] bg-[#F8F9FA] border-b border-[#E8EAED] overflow-hidden flex items-center justify-center cursor-pointer"
                >
                  <img
                    src={asset.url}
                    alt={asset.label}
                    referrerPolicy="no-referrer"
                    className={
                      asset.category === 'Branding'
                        ? 'max-h-full max-w-full object-contain p-3'
                        : 'w-full h-full object-cover'
                    }
                  />
                </button>
                <div className="p-3.5">
                  <div className="text-[13px] font-medium text-[#202124] truncate">
                    {asset.label}
                  </div>
                  <div className="text-[12px] text-[#70757A] mt-0.5">
                    {asset.category} · {asset.addedAt}
                  </div>
                </div>
              </div>
              <div className="px-3.5 pb-3.5 flex items-center justify-between gap-2 text-[12px]">
                <button
                  type="button"
                  onClick={() => handleCopy(asset.id, asset.url)}
                  className="inline-flex items-center gap-1 font-medium text-[#1A73E8] hover:underline cursor-pointer"
                >
                  {copiedId === asset.id ? (
                    <>
                      <Check className="w-3 h-3 text-[#1E8E3E]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy URL
                    </>
                  )}
                </button>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...asset })}
                    className="text-[#5F6368] hover:text-[#202124] cursor-pointer"
                    title="Edit details"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  {!asset.builtIn &&
                    (confirmDeleteId === asset.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          void deleteMedia(asset.id)
                            .then(() => {
                              setConfirmDeleteId(null);
                              onNotify(`Removed "${asset.label}".`);
                            })
                            .catch(() => onNotify('Could not delete media asset.'));
                        }}
                        className="font-semibold text-[#D93025] cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(asset.id)}
                        className="text-[#D93025] hover:opacity-80 cursor-pointer"
                        title="Delete asset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[#5F6368] font-medium">
                  <th className="py-2.5 px-4">Preview</th>
                  <th className="py-2.5 px-3">Label</th>
                  <th className="py-2.5 px-3">Folder</th>
                  <th className="py-2.5 px-3">Added</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAED]">
                {filtered.map((asset) => (
                  <tr key={asset.id} className="hover:bg-[#F8F9FA]">
                    <td className="py-2.5 px-4 w-20">
                      <img
                        src={asset.url}
                        alt={asset.label}
                        referrerPolicy="no-referrer"
                        onClick={() => setPreviewAsset(asset)}
                        className="w-14 h-9 rounded object-cover border border-[#E8EAED] cursor-pointer"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-[#202124]">{asset.label}</div>
                      <div className="text-[11.5px] font-mono text-[#70757A] max-w-sm truncate">
                        {asset.url}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[#5F6368]">{asset.category}</td>
                    <td className="py-2.5 px-3 text-[#5F6368] tabular-nums">{asset.addedAt}</td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3 text-[12.5px]">
                        <button
                          type="button"
                          onClick={() => handleCopy(asset.id, asset.url)}
                          className="font-medium text-[#1A73E8] hover:underline cursor-pointer"
                        >
                          {copiedId === asset.id ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing({ ...asset })}
                          className="text-[#5F6368] hover:text-[#202124] cursor-pointer"
                        >
                          Edit
                        </button>
                        {!asset.builtIn && (
                          <button
                            type="button"
                            onClick={() => {
                              void deleteMedia(asset.id)
                                .then(() => onNotify(`Removed "${asset.label}".`))
                                .catch(() => onNotify('Could not delete media asset.'));
                            }}
                            className="text-[#D93025] hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Metadata Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-[#202124]/45 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-[#DADCE0] rounded-2xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E8EAED] flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold text-[#202124]">
                Edit media asset
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3.5 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">Label</label>
                <input
                  type="text"
                  value={editing.label}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, label: e.target.value } : prev))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">Folder</label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, category: e.target.value } : prev))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#DADCE0] bg-white"
                >
                  {FOLDERS.filter((f) => f !== 'All').map((folder) => (
                    <option key={folder} value={folder}>
                      {folder}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#5F6368] mb-1">URL</label>
                <input
                  type="text"
                  value={editing.url}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, url: e.target.value } : prev))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#DADCE0]"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-9 px-4 rounded-full border border-[#DADCE0] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveEdit()}
                  className="h-9 px-5 rounded-full bg-[#1A73E8] text-white font-medium hover:bg-[#1765CC] cursor-pointer"
                >
                  Save changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Preview */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-50 bg-[#202124]/80 flex items-center justify-center p-6"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            className="max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#E8EAED] flex items-center justify-between">
              <div className="min-w-0">
                <div className="text-[14.5px] font-semibold text-[#202124] truncate">
                  {previewAsset.label}
                </div>
                <div className="text-[12px] text-[#5F6368]">
                  {previewAsset.category} · {previewAsset.addedAt}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="p-1.5 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#F8F9FA] p-6 flex items-center justify-center max-h-[70vh]">
              <img
                src={previewAsset.url}
                alt={previewAsset.label}
                referrerPolicy="no-referrer"
                className="max-h-[60vh] max-w-full object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

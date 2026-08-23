import React, { useState, useEffect } from 'react';
import {
  Image as ImageIcon,
  Search,
  Copy,
  Trash2,
  Eye,
  RefreshCw,
  Check,
  Grid,
  List,
  Filter,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { mediaService, MediaItem } from '../../services/mediaService';
import { toast } from '../../store/useToastStore';

export const AdminMediaLibraryPage: React.FC = () => {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Modal State
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<MediaItem | null>(null);

  const fetchMedia = async () => {
    setLoading(true);
    const res = await mediaService.getMediaList({
      search,
      format: formatFilter,
      page,
      limit: 20,
    });

    if (res.success && res.data) {
      setMediaList(res.data);
      if (res.meta) {
        setTotalItems(res.meta.total);
        setTotalPages(res.meta.totalPages || 1);
      }
    } else {
      toast.error('Failed to load media library', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMedia();
  }, [search, formatFilter, page]);

  const handleCopyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success('URL Copied', 'Secure Cloudinary image URL copied to clipboard.');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteSubmit = async () => {
    if (!deleteConfirmation) return;
    const res = await mediaService.deleteMedia(deleteConfirmation.id);
    if (res.success) {
      toast.warning('Media Deleted', 'Image removed from Cloudinary and database.');
      setDeleteConfirmation(null);
      fetchMedia();
    } else {
      toast.error('Deletion failed', res.message);
    }
  };

  const formatBytes = (bytes?: number) => {
    if (!bytes) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 flex items-center gap-2">
            <ImageIcon className="w-6 h-6 text-champagne-700" />
            Cloudinary Media Library
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Central repository of Cloudinary images, responsive transformations, format metadata, and usage associations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-stone-100 p-0.5 rounded-xs border border-stone-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-xs text-xs font-semibold ${viewMode === 'grid' ? 'bg-white text-charcoal-900 shadow-xs' : 'text-stone-500'}`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-xs text-xs font-semibold ${viewMode === 'table' ? 'bg-white text-charcoal-900 shadow-xs' : 'text-stone-500'}`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={fetchMedia}
            className="p-2 text-stone-600 hover:text-charcoal-900 bg-white border border-stone-200 rounded-sm transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-sm border border-stone-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
            <input
              type="text"
              placeholder="Search by Filename, Public ID, or Folder..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs pl-9 pr-3 py-2 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
            />
          </div>

          <select
            value={formatFilter}
            onChange={(e) => {
              setFormatFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Image Formats</option>
            <option value="jpg">JPG / JPEG</option>
            <option value="png">PNG</option>
            <option value="webp">WEBP</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-stone-500 pt-1 font-medium">
          <span>Showing {mediaList.length} of {totalItems} Cloudinary Assets</span>
        </div>
      </div>

      {/* Main Grid / Table Content */}
      {loading ? (
        <div className="p-12 text-center text-xs text-stone-500 flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-champagne-700" />
          Loading media library...
        </div>
      ) : mediaList.length === 0 ? (
        <div className="p-12 bg-white rounded-sm border border-stone-200 text-center space-y-2">
          <p className="font-serif text-lg text-charcoal-900">No media assets found</p>
          <p className="text-xs text-stone-500">Upload images in Product CRUD or CMS pages to see them in this library.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {mediaList.map((m) => (
            <div key={m.id} className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs group hover:border-champagne-400 transition-all flex flex-col justify-between">
              <div className="relative aspect-square bg-stone-100 overflow-hidden">
                <img src={m.secureUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />

                {/* Overlays */}
                <div className="absolute top-2 left-2 flex gap-1">
                  <span className="bg-charcoal-900/80 text-white text-[9px] uppercase px-1.5 py-0.5 font-mono rounded-xs">
                    {m.format || 'jpg'}
                  </span>
                  {m.inUse && (
                    <span className="bg-emerald-600/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-xs uppercase">
                      In Use
                    </span>
                  )}
                </div>

                <button
                  onClick={() => setSelectedMedia(m)}
                  className="absolute inset-0 bg-charcoal-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                >
                  <Eye className="w-6 h-6" />
                </button>
              </div>

              <div className="p-2.5 space-y-1.5 text-[11px]">
                <p className="font-semibold text-charcoal-900 truncate" title={m.originalFilename || m.publicId}>
                  {m.originalFilename || m.publicId.split('/').pop()}
                </p>

                <div className="flex items-center justify-between text-[10px] text-stone-400 font-mono">
                  <span>{m.width && m.height ? `${m.width}x${m.height}` : 'Image'}</span>
                  <span>{formatBytes(m.bytes)}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                  <button
                    onClick={() => handleCopyUrl(m.secureUrl, m.id)}
                    className="text-stone-600 hover:text-charcoal-900 flex items-center gap-1 font-semibold text-[10px]"
                    title="Copy Image URL"
                  >
                    {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === m.id ? 'Copied' : 'Copy URL'}</span>
                  </button>

                  <button
                    onClick={() => setDeleteConfirmation(m)}
                    className="text-rose-600 hover:text-rose-800 p-1"
                    title="Delete Media"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
              <tr>
                <th className="py-3 px-4">Asset</th>
                <th className="py-3 px-4">Public ID</th>
                <th className="py-3 px-4">Dimensions</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Usage</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-medium">
              {mediaList.map((m) => (
                <tr key={m.id} className="hover:bg-stone-50/80">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img src={m.secureUrl} alt="" className="w-10 h-10 rounded-xs object-cover border border-stone-200" />
                    <div>
                      <p className="font-semibold text-charcoal-900">{m.originalFilename || 'Media Asset'}</p>
                      <p className="text-[10px] text-stone-400 font-mono">{m.format?.toUpperCase()}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-stone-600 max-w-xs truncate">{m.publicId}</td>
                  <td className="py-3 px-4 font-mono">{m.width && m.height ? `${m.width} x ${m.height}` : 'N/A'}</td>
                  <td className="py-3 px-4 font-mono">{formatBytes(m.bytes)}</td>
                  <td className="py-3 px-4">
                    {m.inUse && m.usages ? (
                      <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-xs font-semibold">
                        {m.usages[0]}
                      </span>
                    ) : (
                      <span className="text-[10px] text-stone-400">Unused</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleCopyUrl(m.secureUrl, m.id)}
                      className="p-1.5 text-stone-600 hover:text-charcoal-900 bg-stone-100 rounded-xs font-semibold"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setSelectedMedia(m)}
                      className="p-1.5 text-stone-600 hover:text-charcoal-900 bg-stone-100 rounded-xs font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmation(m)}
                      className="p-1.5 text-rose-600 hover:text-rose-800 bg-rose-50 rounded-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-stone-50 p-4 border border-stone-200 rounded-sm flex items-center justify-between text-xs text-stone-600">
          <span>Page {page} of {totalPages}</span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1.5 bg-white border border-stone-300 rounded-xs hover:bg-stone-100 disabled:opacity-50 flex items-center gap-1 font-medium"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1.5 bg-white border border-stone-300 rounded-xs hover:bg-stone-100 disabled:opacity-50 flex items-center gap-1 font-medium"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Media Detail Preview Modal */}
      {selectedMedia && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-2xl w-full p-6 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                Cloudinary Asset Metadata
              </h3>
              <button onClick={() => setSelectedMedia(null)} className="text-stone-400 hover:text-charcoal-900">
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="aspect-square bg-stone-100 border border-stone-200 rounded-sm overflow-hidden flex items-center justify-center">
                <img src={selectedMedia.secureUrl} alt="" className="w-full h-full object-contain" />
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-[10px] uppercase font-bold text-stone-400">Filename:</p>
                  <p className="font-bold text-charcoal-900">{selectedMedia.originalFilename || 'Media Asset'}</p>
                </div>

                <div>
                  <p className="text-[10px] uppercase font-bold text-stone-400">Public ID:</p>
                  <p className="font-mono text-stone-700 text-[11px] break-all">{selectedMedia.publicId}</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-stone-400">Dimensions:</p>
                    <p className="font-mono">{selectedMedia.width} x {selectedMedia.height} px</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-stone-400">File Size:</p>
                    <p className="font-mono">{formatBytes(selectedMedia.bytes)}</p>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] uppercase font-bold text-stone-400">Associated Usage:</p>
                  {selectedMedia.usages && selectedMedia.usages.length > 0 ? (
                    <div className="space-y-1 mt-1">
                      {selectedMedia.usages.map((u, idx) => (
                        <span key={idx} className="block text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-xs font-medium">
                          {u}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-stone-400 italic">Not associated with any active products or CMS blocks.</p>
                  )}
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleCopyUrl(selectedMedia.secureUrl, selectedMedia.id)}>
                    <Copy className="w-3.5 h-3.5 mr-1" /> Copy URL
                  </Button>
                  <a href={selectedMedia.secureUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="secondary" size="sm">
                      <ExternalLink className="w-3.5 h-3.5 mr-1" /> Open Image
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scale-in">
            <h3 className="font-serif text-lg font-semibold text-rose-600 border-b border-stone-100 pb-2">
              Delete Cloudinary Media Asset?
            </h3>

            {deleteConfirmation.inUse && (
              <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xs text-[11px] space-y-1 font-medium">
                <p className="font-bold">Usage Warning:</p>
                <p>This image is currently attached to active content ({deleteConfirmation.usages?.join(', ')}). Deleting it will remove the thumbnail reference.</p>
              </div>
            )}

            <p className="text-xs text-stone-600">
              Are you sure you want to delete <strong className="font-mono">{deleteConfirmation.publicId}</strong>?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirmation(null)}>
                Cancel
              </Button>
              <Button variant="gold" size="sm" onClick={handleDeleteSubmit} className="bg-rose-600 text-white hover:bg-rose-700 border-rose-700">
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

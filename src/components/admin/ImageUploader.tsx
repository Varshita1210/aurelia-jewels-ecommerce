import React, { useState, useRef } from 'react';
import { Upload, X, Star, ArrowUp, ArrowDown, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import { mediaService, MediaItem } from '../../services/mediaService';
import { toast } from '../../store/useToastStore';

export interface ImageUploadItem {
  id?: string;
  url: string;
  altText?: string;
  sortOrder: number;
  isPrimary: boolean;
  mediaId?: string;
}

export interface ImageUploaderProps {
  images: ImageUploadItem[];
  onChange: (images: ImageUploadItem[]) => void;
  maxFiles?: number;
  folder?: string;
  singleMode?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  images,
  onChange,
  maxFiles = 10,
  folder = 'aurelia/products',
  singleMode = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  const handleFilesSelect = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);

    if (images.length + fileArray.length > maxFiles) {
      toast.error(`Maximum limit exceeded. You can only upload up to ${maxFiles} images.`);
      return;
    }

    setIsUploading(true);
    const newItems: ImageUploadItem[] = [...images];

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];

      // Validate File Size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`File "${file.name}" is too large. Image size must be less than 10MB.`);
        continue;
      }

      // Validate File MIME Type
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())) {
        toast.error(`File "${file.name}" has invalid format. Only JPG, PNG, and WEBP allowed.`);
        continue;
      }

      setUploadProgress(`Uploading ${i + 1} of ${fileArray.length}: ${file.name}...`);

      const res = await mediaService.uploadMedia(file, folder);
      if (res.success && res.data) {
        const isFirst = newItems.length === 0;
        newItems.push({
          url: res.data.secureUrl,
          altText: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
          sortOrder: newItems.length,
          isPrimary: singleMode ? true : isFirst,
          mediaId: res.data.id,
        });
      } else {
        toast.error(`Failed to upload ${file.name}`, res.message);
      }
    }

    if (singleMode && newItems.length > 1) {
      onChange([newItems[newItems.length - 1]]);
    } else {
      onChange(newItems);
    }

    setIsUploading(false);
    setUploadProgress('');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesSelect(e.dataTransfer.files);
    }
  };

  const handleRemove = (index: number) => {
    const updated = images.filter((_, idx) => idx !== index);
    // If we removed the primary image, make the first remaining image primary
    if (updated.length > 0 && !updated.some((img) => img.isPrimary)) {
      updated[0].isPrimary = true;
    }
    // Re-index sort order
    updated.forEach((img, idx) => {
      img.sortOrder = idx;
    });
    onChange(updated);
  };

  const handleSetPrimary = (index: number) => {
    const updated = images.map((img, idx) => ({
      ...img,
      isPrimary: idx === index,
    }));
    onChange(updated);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= images.length) return;

    const updated = [...images];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;

    // Update sortOrders
    updated.forEach((img, idx) => {
      img.sortOrder = idx;
    });
    onChange(updated);
  };

  const handleAltTextChange = (index: number, altText: string) => {
    const updated = [...images];
    updated[index].altText = altText;
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      {/* Upload Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`
          border-2 border-dashed rounded-sm p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2
          ${dragOver ? 'border-champagne-500 bg-amber-50/60' : 'border-stone-300 hover:border-champagne-400 bg-stone-50/50 hover:bg-stone-50'}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={!singleMode}
          className="hidden"
          onChange={(e) => e.target.files && handleFilesSelect(e.target.files)}
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2 text-champagne-700 py-2">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-xs font-semibold">{uploadProgress || 'Uploading image to Cloudinary...'}</p>
          </div>
        ) : (
          <>
            <div className="p-3 bg-white border border-stone-200 rounded-full text-champagne-700 shadow-xs">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-charcoal-900">
                Drag & Drop {singleMode ? 'image' : 'images'} here, or <span className="text-champagne-700 underline">browse files</span>
              </p>
              <p className="text-[10px] text-stone-400 mt-1">
                Supports JPG, PNG, WEBP up to 10MB. (Max {maxFiles} {singleMode ? 'file' : 'files'})
              </p>
            </div>
          </>
        )}
      </div>

      {/* Image Thumbnails & Controls */}
      {images.length > 0 && (
        <div className="space-y-3 pt-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-600 flex items-center justify-between">
            <span>Uploaded Media ({images.length})</span>
            {!singleMode && <span className="text-[10px] font-normal text-stone-400">Drag/reorder or select primary thumbnail</span>}
          </p>

          <div className="space-y-2">
            {images.map((img, idx) => (
              <div
                key={img.url + idx}
                className={`
                  flex items-center gap-3 p-2.5 rounded-sm border transition-all bg-white
                  ${img.isPrimary ? 'border-champagne-500 ring-1 ring-champagne-400' : 'border-stone-200'}
                `}
              >
                {/* Thumbnail */}
                <div className="relative w-14 h-14 rounded-xs overflow-hidden bg-stone-100 border border-stone-200 flex-shrink-0">
                  <img src={img.url} alt={img.altText || ''} className="w-full h-full object-cover" />
                  {img.isPrimary && (
                    <span className="absolute top-0 left-0 bg-champagne-400 text-charcoal-900 text-[8px] font-bold px-1 rounded-br-xs uppercase">
                      Primary
                    </span>
                  )}
                </div>

                {/* Alt Text & Meta */}
                <div className="flex-1 space-y-1">
                  <input
                    type="text"
                    placeholder="Descriptive Alt Text (e.g. 18K solid gold diamond ring)..."
                    value={img.altText || ''}
                    onChange={(e) => handleAltTextChange(idx, e.target.value)}
                    className="w-full text-xs p-1.5 border border-stone-200 rounded-xs focus:outline-none focus:border-champagne-500"
                  />
                  <div className="flex items-center gap-2 text-[10px] text-stone-400 font-mono">
                    <span>Sort Order: #{idx + 1}</span>
                    <span>&bull;</span>
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(idx)}
                      className={`font-semibold hover:underline ${img.isPrimary ? 'text-champagne-700 font-bold' : 'text-stone-500'}`}
                    >
                      {img.isPrimary ? 'Primary Image' : 'Set as Primary'}
                    </button>
                  </div>
                </div>

                {/* Move & Remove Controls */}
                <div className="flex items-center gap-1">
                  {!singleMode && (
                    <>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, 'up')}
                        className="p-1 text-stone-500 hover:text-charcoal-900 disabled:opacity-30"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === images.length - 1}
                        onClick={() => handleMove(idx, 'down')}
                        className="p-1 text-stone-500 hover:text-charcoal-900 disabled:opacity-30"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-xs"
                    title="Remove Image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

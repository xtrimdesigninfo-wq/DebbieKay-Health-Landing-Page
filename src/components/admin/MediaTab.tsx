import { useState } from 'react';
import { Film, ImagePlus, Trash2, Upload } from 'lucide-react';
import {
  deleteMediaFromStorage,
  saveSiteContent,
  uploadMediaToStorage,
} from '../../data/contentService';
import { SiteContent } from '../../types/content';
import {
  compressImageClientSide,
  validateImageFile,
  validateVideoFile,
} from '../../utils/imageCompress';
import { isValidHttpsUrl, parseVideoEmbed } from '../../utils/security';

interface MediaTabProps {
  content: SiteContent;
  onContentChange: (updated: SiteContent) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

export function MediaTab({ content, onContentChange, onToast }: MediaTabProps) {
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [videoUrlInput, setVideoUrlInput] = useState(content.video_url || '');
  const [busySlot, setBusySlot] = useState<string | null>(null);

  const handleImageUpload = async (field: 'hero_image_url' | 'host_image_url', file: File) => {
    const err = validateImageFile(file);
    if (err) {
      onToast(err, 'error');
      return;
    }

    setBusySlot(field);
    setUploadProgress((p) => ({ ...p, [field]: 10 }));

    try {
      const compressed = await compressImageClientSide(file);
      const folder = field === 'hero_image_url' ? 'hero' : 'host';
      const oldUrl = content[field];

      const publicUrl = await uploadMediaToStorage(compressed, folder, (pct) =>
        setUploadProgress((p) => ({ ...p, [field]: pct }))
      );

      const updated: SiteContent = { ...content, [field]: publicUrl };
      const saved = await saveSiteContent(updated);
      onContentChange(saved);

      if (oldUrl && oldUrl !== publicUrl) {
        await deleteMediaFromStorage(oldUrl);
      }
      onToast('Image uploaded and saved.');
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Image upload failed.', 'error');
    } finally {
      setBusySlot(null);
      setUploadProgress((p) => ({ ...p, [field]: 0 }));
    }
  };

  const handleRemoveMedia = async (field: 'hero_image_url' | 'host_image_url' | 'video_url') => {
    setBusySlot(field);
    try {
      const oldUrl = content[field];
      const updated: SiteContent = { ...content, [field]: '' };
      const saved = await saveSiteContent(updated);
      onContentChange(saved);
      if (field === 'video_url') {
        setVideoUrlInput('');
      }
      if (oldUrl) {
        await deleteMediaFromStorage(oldUrl);
      }
      onToast('Media removed.');
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Could not remove media.', 'error');
    } finally {
      setBusySlot(null);
    }
  };

  const handleVideoUpload = async (file: File) => {
    const err = validateVideoFile(file);
    if (err) {
      onToast(err, 'error');
      return;
    }

    setBusySlot('video_url');
    setUploadProgress((p) => ({ ...p, video_url: 10 }));

    try {
      const oldUrl = content.video_url;
      const publicUrl = await uploadMediaToStorage(file, 'video', (pct) =>
        setUploadProgress((p) => ({ ...p, video_url: pct }))
      );
      const saved = await saveSiteContent({ ...content, video_url: publicUrl });
      onContentChange(saved);
      setVideoUrlInput(publicUrl);

      if (oldUrl && oldUrl !== publicUrl) {
        await deleteMediaFromStorage(oldUrl);
      }
      onToast('Promo video uploaded and saved.');
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Video upload failed.', 'error');
    } finally {
      setBusySlot(null);
      setUploadProgress((p) => ({ ...p, video_url: 0 }));
    }
  };

  const handleSaveVideoUrl = async () => {
    const trimmed = videoUrlInput.trim();
    if (trimmed && !isValidHttpsUrl(trimmed)) {
      onToast('Video URL must start with https://', 'error');
      return;
    }
    if (trimmed && parseVideoEmbed(trimmed).kind === 'none') {
      onToast('Please enter a valid YouTube, TikTok video, or MP4 https:// URL.', 'error');
      return;
    }

    setBusySlot('video_url');
    try {
      const saved = await saveSiteContent({ ...content, video_url: trimmed });
      onContentChange(saved);
      onToast('Video URL saved.');
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Failed to save video URL.', 'error');
    } finally {
      setBusySlot(null);
    }
  };

  const renderImageCard = (
    field: 'hero_image_url' | 'host_image_url',
    label: string,
    hint: string
  ) => {
    const url = content[field];
    const progress = uploadProgress[field] || 0;
    const isBusy = busySlot === field;

    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#0F172A]">{label}</h3>
          <p className="text-xs text-[#475569] mt-0.5">{hint}</p>
        </div>

        {url ? (
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[4/3] max-w-sm">
            <img
              src={url}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-[#EEF4FF]/40 p-6 max-w-sm text-center text-xs text-[#475569]">
            Using the built-in default illustration. Upload an image to replace it.
          </div>
        )}

        {progress > 0 && (
          <div className="w-full max-w-sm bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#1D4ED8] h-2 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer">
            <ImagePlus className="w-4 h-4" aria-hidden="true" />
            <span>{isBusy ? 'Uploading...' : url ? 'Replace Image' : 'Upload Image'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={isBusy}
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageUpload(field, file);
              }}
            />
          </label>

          {url && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleRemoveMedia(field)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A]">Media</h2>
        <p className="text-sm text-[#475569] mt-1">
          Upload photos (automatically compressed under 2MB) or add an optional promo video.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {renderImageCard(
          'hero_image_url',
          'Hero Image',
          'Shown beside the hero headline. JPG, PNG, or WebP (max 2MB).'
        )}
        {renderImageCard(
          'host_image_url',
          'Host Photo',
          'Shown in the Meet Your Host section. JPG, PNG, or WebP (max 2MB).'
        )}
      </div>

      {/* Promo Video */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <Film className="w-5 h-5 text-[#1D4ED8] mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Optional Promo Video</h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Upload an MP4 video (max 50MB) or paste a YouTube or TikTok video URL. Leave empty to
              hide the video section.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="url"
            value={videoUrlInput}
            onChange={(e) => setVideoUrlInput(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=... or TikTok video URL"
            aria-label="Promo video URL"
            className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
          />
          <button
            type="button"
            disabled={busySlot === 'video_url'}
            onClick={handleSaveVideoUrl}
            className="min-h-[44px] px-5 rounded-full bg-[#EEF4FF] hover:bg-blue-100 text-[#1D4ED8] text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            Save Video URL
          </button>
        </div>

        {uploadProgress.video_url ? (
          <div className="w-full max-w-md bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#1D4ED8] h-2 transition-all duration-200"
              style={{ width: `${uploadProgress.video_url}%` }}
            />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer">
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>{busySlot === 'video_url' ? 'Uploading...' : 'Upload MP4 Video'}</span>
            <input
              type="file"
              accept="video/mp4"
              disabled={busySlot === 'video_url'}
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleVideoUpload(file);
              }}
            />
          </label>

          {content.video_url && (
            <button
              type="button"
              disabled={busySlot === 'video_url'}
              onClick={() => handleRemoveMedia('video_url')}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Remove Video</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
